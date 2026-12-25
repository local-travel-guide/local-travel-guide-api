const express = require('express');
const pool = require('../db');

const router = express.Router();

router.get('/health', async function (req, res) {
  try {
    const [rows] = await pool.execute('SELECT COUNT(*) AS count FROM destinations');
    res.status(200).json({ status: 'ok', destinations: Number(rows[0].count) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Database unavailable' });
  }
});

module.exports = router;
