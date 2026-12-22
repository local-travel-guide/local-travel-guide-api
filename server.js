require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT COUNT(*) AS total FROM destinations');
    res.json({ status: 'ok', destinations: rows[0].total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', message: 'Database error' });
  }
});
const destinationSql = `
  SELECT d.id, d.name, d.province_id, p.name AS province_name,
         d.category, d.description, d.image_url, d.map_url,
         ROUND(AVG(r.rating), 1) + 0e0 AS average_rating,
         COUNT(r.id) AS review_count
  FROM destinations d
  JOIN provinces p ON p.id = d.province_id
  LEFT JOIN reviews r ON r.destination_id = d.id`;

app.get('/api/provinces', async (req, res) => {
  const [rows] = await db.query('SELECT id, name FROM provinces ORDER BY name');
  res.json(rows);
});

app.get('/api/destinations', async (req, res) => {
  const { search, province, category } = req.query;
  const where = [];
  const values = [];

  if (search) {
    where.push('d.name LIKE ?');
    values.push(`%${search}%`);
  }
  if (province) {
    if (!/^\d+$/.test(province)) {
      return res.status(400).json({ error: 'province must be a number' });
    }
    where.push('d.province_id = ?');
    values.push(Number(province));
  }
  if (category) {
    where.push('d.category = ?');
    values.push(category);
  }

  const filter = where.length ? ` WHERE ${where.join(' AND ')}` : '';
  const [rows] = await db.query(
    `${destinationSql}${filter} GROUP BY d.id ORDER BY d.id`,
    values
  );
  res.json(rows);
});

app.get('/api/destinations/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id must be a positive number' });
  }

  const [rows] = await db.query(
    `${destinationSql} WHERE d.id = ? GROUP BY d.id`,
    [id]
  );
  if (rows.length === 0) {
    return res.status(404).json({ error: 'Destination not found' });
  }
  res.json(rows[0]);
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.status ? 'Invalid request' : 'Server error' });
});

app.listen(3000, () => console.log('http://localhost:3000'));