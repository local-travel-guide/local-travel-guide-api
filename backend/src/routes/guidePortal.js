const express = require('express');
const pool = require('../db');
const { requireAccount, requireRole } = require('../middleware/requireAccount');
const { isGuideAvailable } = require('../availability');
const { ERROR_CODES, trimString } = require('../validators');
const { isoDateTime, sendError } = require('../routeUtils');

const router = express.Router();
const bookingCodePattern = /^CTG-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/;
const guideBookingSelect = `
  SELECT b.code, b.guide_id, g.full_name AS guide_name,
         g.full_name_km AS guide_name_km, b.destination_id,
         d.name AS destination_name, d.name_km AS destination_name_km,
         p.name AS province_name, p.name_km AS province_name_km,
         b.customer_name, b.customer_phone, b.customer_email, b.group_size,
         b.start_date, b.end_date, b.session,
         DATEDIFF(b.end_date, b.start_date) + 1 AS days,
         b.total_price, b.status, b.created_at
  FROM bookings b
  JOIN guides g ON g.id = b.guide_id
  JOIN destinations d ON d.id = b.destination_id
  JOIN provinces p ON p.id = d.province_id
`;

function mapBooking(row) {
  return {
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
    customer_phone: row.customer_phone,
    customer_email: row.customer_email,
    group_size: Number(row.group_size),
    start_date: row.start_date,
    end_date: row.end_date,
    session: row.session,
    days: Number(row.days),
    total_price: Number(row.total_price),
    status: row.status,
    created_at: isoDateTime(row.created_at)
  };
}

function routeError(status, message, code) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  return error;
}

function sendRouteFailure(res, error) {
  if (error.status && error.code) {
    return sendError(res, error.status, error.message, error.code);
  }
  console.error(error);
  return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
}

router.get('/guide/bookings', requireAccount, requireRole('guide'), async function (req, res) {
  try {
    const [rows] = await pool.execute(
      guideBookingSelect + ' WHERE b.guide_id = ? ORDER BY b.created_at DESC, b.id DESC',
      [req.auth.guide_id]
    );
    return res.status(200).json(rows.map(mapBooking));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.patch('/guide/bookings/:code/status', requireAccount, requireRole('guide'), async function (req, res) {
  let connection;
  let transactionActive = false;
  try {
    if (!bookingCodePattern.test(req.params.code)) {
      return sendError(res, 400, 'booking code is not valid', ERROR_CODES.BOOKING_CODE_INVALID);
    }
    const [existingRows] = await pool.execute(
      'SELECT id, guide_id, status, start_date, end_date, session FROM bookings WHERE code = ?',
      [req.params.code]
    );
    if (!existingRows.length || Number(existingRows[0].guide_id) !== req.auth.guide_id) {
      return sendError(res, 404, 'Booking not found', ERROR_CODES.BOOKING_NOT_FOUND);
    }
    const status = req.body && trimString(req.body.status);
    if (status !== 'confirmed' && status !== 'cancelled') {
      return sendError(res, 400, 'status must be confirmed or cancelled', ERROR_CODES.STATUS_INVALID);
    }
    if (existingRows[0].status !== 'pending') {
      return sendError(res, 409, 'Only pending requests can be changed by a guide', ERROR_CODES.BOOKING_STATUS_LOCKED);
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionActive = true;
    await connection.execute('SELECT id FROM guides WHERE id = ? FOR UPDATE', [req.auth.guide_id]);
    const [lockedRows] = await connection.execute(
      'SELECT id, status, start_date, end_date, session FROM bookings WHERE code = ? AND guide_id = ? FOR UPDATE',
      [req.params.code, req.auth.guide_id]
    );
    if (!lockedRows.length) {
      throw routeError(404, 'Booking not found', ERROR_CODES.BOOKING_NOT_FOUND);
    }
    if (lockedRows[0].status !== 'pending') {
      throw routeError(409, 'Only pending requests can be changed by a guide', ERROR_CODES.BOOKING_STATUS_LOCKED);
    }
    if (status === 'confirmed') {
      const available = await isGuideAvailable(connection, {
        guideId: req.auth.guide_id,
        startDate: lockedRows[0].start_date,
        endDate: lockedRows[0].end_date,
        session: lockedRows[0].session,
        excludeBookingId: lockedRows[0].id
      });
      if (!available) {
        throw routeError(409, 'Guide is not available for those dates', ERROR_CODES.GUIDE_NOT_AVAILABLE);
      }
    }
    await connection.execute(
      'UPDATE bookings SET status = ? WHERE id = ? AND status = ?',
      [status, lockedRows[0].id, 'pending']
    );
    await connection.commit();
    transactionActive = false;

    const [rows] = await pool.execute(
      guideBookingSelect + ' WHERE b.code = ? AND b.guide_id = ?',
      [req.params.code, req.auth.guide_id]
    );
    return res.status(200).json(mapBooking(rows[0]));
  } catch (error) {
    if (connection && transactionActive) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(rollbackError);
      }
    }
    return sendRouteFailure(res, error);
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
