const express = require('express');
const pool = require('../db');
const { ERROR_CODES, isPositiveInt, validateReview } = require('../validators');
const { isoDateTime, sendError } = require('../routeUtils');

const router = express.Router();

function reviewObject(row) {
  return {
    id: Number(row.id),
    destination_id: Number(row.destination_id),
    author_name: row.author_name,
    rating: Number(row.rating),
    comment: row.comment,
    created_at: isoDateTime(row.created_at)
  };
}

router.get('/destinations/:id/reviews', async function (req, res) {
  try {
    if (!isPositiveInt(req.params.id)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const destinationId = Number(req.params.id);
    const [destinations] = await pool.execute(
      'SELECT id FROM destinations WHERE id = ?',
      [destinationId]
    );
    if (destinations.length === 0) {
      return sendError(res, 404, 'Destination not found', ERROR_CODES.DESTINATION_NOT_FOUND);
    }

    const [rows] = await pool.execute(
      `SELECT id, destination_id, author_name, rating, comment, created_at
       FROM reviews
       WHERE destination_id = ?
       ORDER BY created_at DESC, id DESC`,
      [destinationId]
    );
    return res.status(200).json(rows.map(reviewObject));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.post('/destinations/:id/reviews', async function (req, res) {
  try {
    if (!isPositiveInt(req.params.id)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const destinationId = Number(req.params.id);
    const [destinations] = await pool.execute(
      'SELECT id FROM destinations WHERE id = ?',
      [destinationId]
    );
    if (destinations.length === 0) {
      return sendError(res, 404, 'Destination not found', ERROR_CODES.DESTINATION_NOT_FOUND);
    }

    const validation = validateReview(req.body);
    if (validation.error) {
      return sendError(res, 400, validation.error, validation.code);
    }
    const value = validation.value;
    const [result] = await pool.execute(
      `INSERT INTO reviews (destination_id, author_name, rating, comment)
       VALUES (?, ?, ?, ?)`,
      [destinationId, value.author_name, value.rating, value.comment]
    );
    const [rows] = await pool.execute(
      `SELECT id, destination_id, author_name, rating, comment, created_at
       FROM reviews WHERE id = ?`,
      [result.insertId]
    );
    return res.status(201).json(reviewObject(rows[0]));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

module.exports = router;
