const express = require('express');
const pool = require('../db');
const { requireAccount, requireRole } = require('../middleware/requireAccount');
const { ERROR_CODES, isPositiveInt } = require('../validators');
const { sendError } = require('../routeUtils');

const router = express.Router();

router.get('/account/favorites', requireAccount, requireRole('customer'), async function (req, res) {
  try {
    const [rows] = await pool.execute(
      'SELECT destination_id FROM account_favorites WHERE account_id = ? ORDER BY destination_id',
      [req.auth.id]
    );
    return res.set('Cache-Control', 'no-store').status(200).json(rows.map(function (row) {
      return Number(row.destination_id);
    }));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.post('/account/favorites/:destinationId', requireAccount, requireRole('customer'), async function (req, res) {
  try {
    if (!isPositiveInt(req.params.destinationId)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const destinationId = Number(req.params.destinationId);
    const [destinations] = await pool.execute(
      'SELECT id FROM destinations WHERE id = ?',
      [destinationId]
    );
    if (!destinations.length) {
      return sendError(res, 404, 'Destination not found', ERROR_CODES.DESTINATION_NOT_FOUND);
    }
    await pool.execute(
      'INSERT IGNORE INTO account_favorites (account_id, destination_id) VALUES (?, ?)',
      [req.auth.id, destinationId]
    );
    return res.status(200).json({ destination_id: destinationId, saved: true });
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.delete('/account/favorites/:destinationId', requireAccount, requireRole('customer'), async function (req, res) {
  try {
    if (!isPositiveInt(req.params.destinationId)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const destinationId = Number(req.params.destinationId);
    const [destinations] = await pool.execute(
      'SELECT id FROM destinations WHERE id = ?',
      [destinationId]
    );
    if (!destinations.length) {
      return sendError(res, 404, 'Destination not found', ERROR_CODES.DESTINATION_NOT_FOUND);
    }
    await pool.execute(
      'DELETE FROM account_favorites WHERE account_id = ? AND destination_id = ?',
      [req.auth.id, destinationId]
    );
    return res.status(200).json({ destination_id: destinationId, saved: false });
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

module.exports = router;
