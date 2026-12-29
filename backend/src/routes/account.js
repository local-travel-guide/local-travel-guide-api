const express = require('express');
const pool = require('../db');
const { requireAccount, requireRole } = require('../middleware/requireAccount');
const { ERROR_CODES } = require('../validators');
const { isoDateTime, sendError } = require('../routeUtils');

const router = express.Router();
const bookingCodePattern = /^CTG-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/;
const accountBookingSelect = `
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

router.get('/account/bookings', requireAccount, requireRole('customer'), async function (req, res) {
  try {
    const [rows] = await pool.execute(
      accountBookingSelect + ' WHERE b.account_id = ? ORDER BY b.created_at DESC, b.id DESC',
      [req.auth.id]
    );
    return res.status(200).json(rows.map(mapBooking));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.post('/account/bookings/:code/cancel', requireAccount, requireRole('customer'), async function (req, res) {
  try {
    if (!bookingCodePattern.test(req.params.code)) {
      return sendError(res, 400, 'booking code is not valid', ERROR_CODES.BOOKING_CODE_INVALID);
    }
    const [result] = await pool.execute(
      `UPDATE bookings SET status = 'cancelled'
       WHERE code = ? AND account_id = ? AND status <> 'cancelled'`,
      [req.params.code, req.auth.id]
    );
    if (result.affectedRows === 0) {
      const [rows] = await pool.execute(
        'SELECT status FROM bookings WHERE code = ? AND account_id = ?',
        [req.params.code, req.auth.id]
      );
      if (!rows.length) {
        return sendError(res, 404, 'Booking not found', ERROR_CODES.BOOKING_NOT_FOUND);
      }
      return sendError(res, 409, 'Booking is already cancelled', ERROR_CODES.BOOKING_ALREADY_CANCELLED);
    }
    const [rows] = await pool.execute(
      accountBookingSelect + ' WHERE b.code = ? AND b.account_id = ?',
      [req.params.code, req.auth.id]
    );
    return res.status(200).json(mapBooking(rows[0]));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

module.exports = router;
