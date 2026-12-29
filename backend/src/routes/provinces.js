const express = require('express');
const pool = require('../db');
const { ERROR_CODES, isPositiveInt } = require('../validators');
const { sendError } = require('../routeUtils');

const router = express.Router();
const provinceQuery = `
  SELECT p.id, p.code, p.name, p.name_km, p.is_capital,
         COUNT(DISTINCT d.id) AS destination_count,
         COUNT(DISTINCT CASE WHEN g.is_active = 1 THEN g.id END) AS guide_count
  FROM provinces p
  LEFT JOIN destinations d ON d.province_id = p.id
  LEFT JOIN guides g ON g.province_id = p.id
`;
const provinceGroupBy = `
  GROUP BY p.id, p.code, p.name, p.name_km, p.is_capital
`;

function provinceObject(row) {
  return {
    id: Number(row.id),
    code: row.code,
    name: row.name,
    name_km: row.name_km,
    is_capital: Number(row.is_capital) === 1,
    destination_count: Number(row.destination_count),
    guide_count: Number(row.guide_count)
  };
}

router.get('/provinces', async function (req, res) {
  try {
    const [rows] = await pool.execute(provinceQuery + provinceGroupBy + ' ORDER BY p.id');
    res.status(200).json(rows.map(provinceObject));
  } catch (error) {
    console.error(error);
    sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.get('/provinces/:id', async function (req, res) {
  try {
    if (!isPositiveInt(req.params.id)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const [rows] = await pool.execute(
      provinceQuery + ' WHERE p.id = ? ' + provinceGroupBy,
      [Number(req.params.id)]
    );
    if (rows.length === 0) {
      return sendError(res, 404, 'Province not found', ERROR_CODES.PROVINCE_NOT_FOUND);
    }
    return res.status(200).json(provinceObject(rows[0]));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

module.exports = router;
