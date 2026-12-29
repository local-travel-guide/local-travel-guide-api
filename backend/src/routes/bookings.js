const crypto = require('node:crypto');
const express = require('express');
const pool = require('../db');
const adminKey = require('../middleware/adminKey');
const { requireAccount, requireRole } = require('../middleware/requireAccount');
const { isGuideAvailable } = require('../availability');
const { calculatePrice } = require('../pricing');
const {
  ERROR_CODES,
  isPositiveInt,
  trimString,
  todayInCambodia,
  validateBooking
} = require('../validators');
const { isoDateTime, sendError } = require('../routeUtils');

const router = express.Router();
const BOOKING_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const bookingCodePattern = /^CTG-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/;
const bookingSelect = `
  SELECT b.code, b.guide_id, g.full_name AS guide_name,
         g.full_name_km AS guide_name_km, b.destination_id,
         d.name AS destination_name, d.name_km AS destination_name_km,
         p.name AS province_name, p.name_km AS province_name_km,
         b.customer_name, b.group_size, b.start_date, b.end_date, b.session,
         DATEDIFF(b.end_date, b.start_date) + 1 AS days,
         b.total_price, b.status, b.created_at
  FROM bookings b
  JOIN guides g ON g.id = b.guide_id
  JOIN destinations d ON d.id = b.destination_id
  JOIN provinces p ON p.id = d.province_id
`;

function routeError(status, message, code) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  return error;
}

function bookingCode() {
  let code = 'CTG-';
  for (let index = 0; index < 8; index += 1) {
    code += BOOKING_ALPHABET[crypto.randomInt(BOOKING_ALPHABET.length)];
  }
  return code;
}

function bookingObject(row, includeContact) {
  const booking = {
    code: row.code,
    guide_id: Number(row.guide_id),
    guide_name: row.guide_name,
    guide_name_km: row.guide_name_km,
    destination_id: Number(row.destination_id),
    destination_name: row.destination_name,
    destination_name_km: row.destination_name_km,
    province_name: row.province_name,
    province_name_km: row.province_name_km,
    customer_name: row.customer_name,
    group_size: Number(row.group_size),
    start_date: row.start_date,
    end_date: row.end_date,
    session: row.session,
    days: Number(row.days),
    total_price: Number(row.total_price),
    status: row.status,
    created_at: isoDateTime(row.created_at)
  };
  if (includeContact) {
    booking.customer_phone = row.customer_phone;
    booking.customer_email = row.customer_email;
  }
  return booking;
}

async function findBooking(code, includeContact) {
  const select = includeContact
    ? bookingSelect.replace('b.customer_name,', 'b.customer_name, b.customer_phone, b.customer_email,')
    : bookingSelect;
  const [rows] = await pool.execute(select + ' WHERE b.code = ?', [code]);
  return rows.length ? bookingObject(rows[0], includeContact) : null;
}

function checkBookingCode(res, code) {
  if (!bookingCodePattern.test(code)) {
    sendError(res, 400, 'booking code is not valid', ERROR_CODES.BOOKING_CODE_INVALID);
    return false;
  }
  return true;
}

async function rollback(connection, active) {
  if (!connection || !active) return;
  try {
    await connection.rollback();
  } catch (error) {
    console.error(error);
  }
}

function sendRouteFailure(res, error) {
  if (error.status && error.code) {
    return sendError(res, error.status, error.message, error.code);
  }
  console.error(error);
  return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
}

router.post('/bookings', requireAccount, requireRole('customer'), async function (req, res) {
  let connection;
  let transactionActive = false;
  try {
    const body = Object.assign({}, req.body || {}, {
      customer_name: req.auth.display_name,
      customer_phone: req.auth.customer_phone,
      customer_email: req.auth.email
    });
    const validation = validateBooking(body, todayInCambodia());
    if (validation.error) {
      return sendError(res, 400, validation.error, validation.code);
    }
    const booking = validation.value;

    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionActive = true;

    // Locking the guide row makes simultaneous requests serialize before availability is checked.
    const [guides] = await connection.execute(
      `SELECT id, province_id, price_half_day, price_full_day,
              multi_day_discount_percent
       FROM guides
       WHERE id = ? AND is_active = 1
       FOR UPDATE`,
      [booking.guide_id]
    );
    if (guides.length === 0) {
      throw routeError(404, 'Guide not found', ERROR_CODES.GUIDE_NOT_FOUND);
    }
    const guide = guides[0];

    const [destinations] = await connection.execute(
      'SELECT id, province_id FROM destinations WHERE id = ?',
      [booking.destination_id]
    );
    if (destinations.length === 0) {
      throw routeError(404, 'Destination not found', ERROR_CODES.DESTINATION_NOT_FOUND);
    }
    if (Number(destinations[0].province_id) !== Number(guide.province_id)) {
      throw routeError(
        400,
        "the destination is not in the guide's province",
        ERROR_CODES.DESTINATION_PROVINCE_MISMATCH
      );
    }

    const available = await isGuideAvailable(connection, {
      guideId: booking.guide_id,
      startDate: booking.start_date,
      endDate: booking.end_date,
      session: booking.session
    });
    if (!available) {
      throw routeError(409, 'Guide is not available for those dates', ERROR_CODES.GUIDE_NOT_AVAILABLE);
    }

    const totalPrice = calculatePrice(booking, guide);
    let insertedId = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const [result] = await connection.execute(
          `INSERT INTO bookings
           (code, account_id, guide_id, destination_id, customer_name, customer_phone, customer_email,
            group_size, start_date, end_date, session, total_price, note)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)` ,
          [bookingCode(), req.auth.id, booking.guide_id, booking.destination_id, booking.customer_name,
            booking.customer_phone, booking.customer_email, booking.group_size,
            booking.start_date, booking.end_date, booking.session, totalPrice, booking.note]
        );
        insertedId = result.insertId;
        break;
      } catch (error) {
        if (error.code !== 'ER_DUP_ENTRY' || attempt === 4) throw error;
      }
    }
    await connection.commit();
    transactionActive = false;

    const [rows] = await pool.execute(bookingSelect + ' WHERE b.id = ?', [insertedId]);
    return res.status(201).json(bookingObject(rows[0], false));
  } catch (error) {
    await rollback(connection, transactionActive);
    return sendRouteFailure(res, error);
  } finally {
    if (connection) connection.release();
  }
});

router.get('/bookings', adminKey, async function (req, res) {
  try {
    const where = [];
    const values = [];
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : req.query.status;
    const province = typeof req.query.province === 'string'
      ? req.query.province.trim()
      : req.query.province;
    const guide = typeof req.query.guide === 'string' ? req.query.guide.trim() : req.query.guide;
    if (status !== undefined && status !== '' &&
        (typeof status !== 'string' || !['pending', 'confirmed', 'cancelled'].includes(status))) {
      return sendError(res, 400, 'status is not valid', ERROR_CODES.STATUS_INVALID);
    }
    if (province !== undefined && province !== '' &&
        (typeof province !== 'string' || !/^\d+$/.test(province) ||
         !Number.isSafeInteger(Number(province)))) {
      return sendError(res, 400, 'province must be a number', ERROR_CODES.PROVINCE_QUERY_INVALID);
    }
    if (guide !== undefined && guide !== '' &&
        (typeof guide !== 'string' || !/^\d+$/.test(guide) ||
         !Number.isSafeInteger(Number(guide)))) {
      return sendError(res, 400, 'guide must be a number', ERROR_CODES.ID_INVALID);
    }
    if (status) {
      where.push('b.status = ?');
      values.push(status);
    }
    if (province) {
      where.push('d.province_id = ?');
      values.push(Number(province));
    }
    if (guide) {
      where.push('b.guide_id = ?');
      values.push(Number(guide));
    }
    const whereSql = where.length ? ' WHERE ' + where.join(' AND ') : '';
    const select = bookingSelect.replace(
      'b.customer_name,',
      'b.customer_name, b.customer_phone, b.customer_email,'
    );
    const [rows] = await pool.execute(
      select + whereSql + ' ORDER BY b.created_at DESC, b.id DESC',
      values
    );
    return res.status(200).json(rows.map(function (row) {
      return bookingObject(row, true);
    }));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.get('/bookings/:code', requireAccount, requireRole('customer'), async function (req, res) {
  try {
    if (!checkBookingCode(res, req.params.code)) return;
    const [owners] = await pool.execute(
      'SELECT id FROM bookings WHERE code = ? AND account_id = ?',
      [req.params.code, req.auth.id]
    );
    if (!owners.length) {
      return sendError(res, 404, 'Booking not found', ERROR_CODES.BOOKING_NOT_FOUND);
    }
    const booking = await findBooking(req.params.code, false);
    if (!booking) return sendError(res, 404, 'Booking not found', ERROR_CODES.BOOKING_NOT_FOUND);
    return res.status(200).json(booking);
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.post('/bookings/:code/cancel', requireAccount, requireRole('customer'), async function (req, res) {
  try {
    if (!checkBookingCode(res, req.params.code)) return;
    const [owners] = await pool.execute(
      'SELECT id FROM bookings WHERE code = ? AND account_id = ?',
      [req.params.code, req.auth.id]
    );
    if (!owners.length) {
      return sendError(res, 404, 'Booking not found', ERROR_CODES.BOOKING_NOT_FOUND);
    }
    const booking = await findBooking(req.params.code, false);
    if (!booking) return sendError(res, 404, 'Booking not found', ERROR_CODES.BOOKING_NOT_FOUND);
    if (booking.status === 'cancelled') {
      return sendError(res, 409, 'Booking is already cancelled', ERROR_CODES.BOOKING_ALREADY_CANCELLED);
    }
    const [result] = await pool.execute(
      `UPDATE bookings SET status = 'cancelled'
       WHERE code = ? AND account_id = ? AND status <> 'cancelled'`,
      [req.params.code, req.auth.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 409, 'Booking is already cancelled', ERROR_CODES.BOOKING_ALREADY_CANCELLED);
    }
    return res.status(200).json(await findBooking(req.params.code, false));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.patch('/bookings/:code/status', adminKey, async function (req, res) {
  let connection;
  let transactionActive = false;
  try {
    if (!checkBookingCode(res, req.params.code)) return;
    const existing = await findBooking(req.params.code, false);
    if (!existing) return sendError(res, 404, 'Booking not found', ERROR_CODES.BOOKING_NOT_FOUND);
    const status = req.body && trimString(req.body.status);
    if (status !== 'confirmed' && status !== 'cancelled') {
      return sendError(
        res,
        400,
        'status must be confirmed or cancelled',
        ERROR_CODES.STATUS_INVALID
      );
    }

    if (status === 'confirmed') {
      connection = await pool.getConnection();
      await connection.beginTransaction();
      transactionActive = true;
      const [guides] = await connection.execute(
        'SELECT id FROM guides WHERE id = ? FOR UPDATE',
        [existing.guide_id]
      );
      if (guides.length === 0) {
        throw routeError(404, 'Guide not found', ERROR_CODES.GUIDE_NOT_FOUND);
      }
      const [bookingRows] = await connection.execute(
        'SELECT id FROM bookings WHERE code = ?',
        [req.params.code]
      );
      if (bookingRows.length === 0) {
        throw routeError(404, 'Booking not found', ERROR_CODES.BOOKING_NOT_FOUND);
      }
      const available = await isGuideAvailable(connection, {
        guideId: existing.guide_id,
        startDate: existing.start_date,
        endDate: existing.end_date,
        session: existing.session,
        excludeBookingId: bookingRows[0].id
      });
      if (!available) {
        throw routeError(409, 'Guide is not available for those dates', ERROR_CODES.GUIDE_NOT_AVAILABLE);
      }
      await connection.execute(
        'UPDATE bookings SET status = ? WHERE code = ?',
        [status, req.params.code]
      );
      await connection.commit();
      transactionActive = false;
    } else {
      await pool.execute('UPDATE bookings SET status = ? WHERE code = ?', [status, req.params.code]);
    }
    return res.status(200).json(await findBooking(req.params.code, false));
  } catch (error) {
    await rollback(connection, transactionActive);
    return sendRouteFailure(res, error);
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
