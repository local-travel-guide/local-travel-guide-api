const express = require('express');
const pool = require('../db');
const adminKey = require('../middleware/adminKey');
const {
  CATEGORY_NAMES,
  ERROR_CODES,
  isPositiveInt,
  validateDestination
} = require('../validators');
const { sendError } = require('../routeUtils');

const router = express.Router();
const destinationSelect = `
  SELECT d.id, d.name, d.name_km, d.province_id, p.code AS province_code,
         p.name AS province_name, p.name_km AS province_name_km,
         d.category, d.description, d.description_km, d.image_url, d.map_url,
         (SELECT ROUND(AVG(r.rating), 1) FROM reviews r
           WHERE r.destination_id = d.id) AS average_rating,
         (SELECT COUNT(*) FROM reviews r WHERE r.destination_id = d.id) AS review_count
  FROM destinations d
  JOIN provinces p ON p.id = d.province_id
`;

function destinationObject(row) {
  return {
    id: Number(row.id),
    name: row.name,
    name_km: row.name_km,
    province_id: Number(row.province_id),
    province_code: row.province_code,
    province_name: row.province_name,
    province_name_km: row.province_name_km,
    category: row.category,
    description: row.description,
    description_km: row.description_km,
    image_url: row.image_url,
    map_url: row.map_url,
    average_rating: row.average_rating === null ? null : Number(row.average_rating),
    review_count: Number(row.review_count)
  };
}

function escapeLike(value) {
  return value.replace(/[!%_]/g, '!$&');
}

function addDestinationFilters(req, res) {
  const where = [];
  const values = [];
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const province = typeof req.query.province === 'string'
    ? req.query.province.trim()
    : req.query.province;
  const category = typeof req.query.category === 'string'
    ? req.query.category.trim()
    : req.query.category;

  if (province !== undefined && province !== '' &&
      (typeof province !== 'string' || !/^\d+$/.test(province) ||
       !Number.isSafeInteger(Number(province)))) {
    sendError(res, 400, 'province must be a number', ERROR_CODES.PROVINCE_QUERY_INVALID);
    return null;
  }
  if (category !== undefined && category !== '' &&
      (typeof category !== 'string' || !CATEGORY_NAMES.includes(category))) {
    sendError(res, 400, 'category is not valid', ERROR_CODES.CATEGORY_INVALID);
    return null;
  }
  if (search) {
    const pattern = '%' + escapeLike(search) + '%';
    where.push("(LOWER(d.name) LIKE LOWER(?) ESCAPE '!' OR LOWER(COALESCE(d.name_km, '')) LIKE LOWER(?) ESCAPE '!')");
    values.push(pattern, pattern);
  }
  if (province !== undefined && province !== '') {
    where.push('d.province_id = ?');
    values.push(Number(province));
  }
  if (category !== undefined && category !== '') {
    where.push('d.category = ?');
    values.push(category);
  }
  return { where, values };
}

router.get('/destinations', async function (req, res) {
  try {
    const filters = addDestinationFilters(req, res);
    if (!filters) return;

    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : req.query.sort;
    if (sort !== undefined && sort !== '' &&
        (typeof sort !== 'string' || !['rating', 'name'].includes(sort))) {
      return sendError(res, 400, 'sort must be rating or name', ERROR_CODES.SORT_INVALID);
    }

    let limit = null;
    if (req.query.limit !== undefined) {
      const value = typeof req.query.limit === 'string' ? req.query.limit.trim() : req.query.limit;
      const number = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
      if (!Number.isSafeInteger(number) || number < 1 || number > 100) {
        return sendError(res, 400, 'limit must be a number from 1 to 100', ERROR_CODES.LIMIT_INVALID);
      }
      limit = number;
    }
    let page = 1;
    if (req.query.page !== undefined) {
      const value = typeof req.query.page === 'string' ? req.query.page.trim() : req.query.page;
      page = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
      if (!Number.isSafeInteger(page) || page < 1 ||
          (limit !== null && !Number.isSafeInteger((page - 1) * limit))) {
        return sendError(res, 400, 'page must be a positive number', ERROR_CODES.PAGE_INVALID);
      }
    }

    const whereSql = filters.where.length ? ' WHERE ' + filters.where.join(' AND ') : '';
    const orderSql = sort === 'name'
      ? ' ORDER BY d.name ASC'
      : sort === 'rating'
        ? ' ORDER BY average_rating IS NULL, average_rating DESC, d.name ASC'
        : ' ORDER BY d.id ASC';
    let sql = destinationSelect + whereSql + orderSql;
    const values = filters.values.slice();
    if (limit !== null) {
      sql += ' LIMIT ? OFFSET ?';
      values.push(limit, (page - 1) * limit);
    }
    const [rows] = await pool.execute(sql, values);

    if (limit !== null) {
      const [countRows] = await pool.execute(
        'SELECT COUNT(*) AS count FROM destinations d' + whereSql,
        filters.values
      );
      res.setHeader('X-Total-Count', String(countRows[0].count));
    }
    return res.status(200).json(rows.map(destinationObject));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.get('/destinations/:id', async function (req, res) {
  try {
    if (!isPositiveInt(req.params.id)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const [rows] = await pool.execute(destinationSelect + ' WHERE d.id = ?', [Number(req.params.id)]);
    if (rows.length === 0) {
      return sendError(res, 404, 'Destination not found', ERROR_CODES.DESTINATION_NOT_FOUND);
    }
    return res.status(200).json(destinationObject(rows[0]));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.post('/destinations', adminKey, async function (req, res) {
  try {
    const validation = await validateDestination(req.body, pool);
    if (validation.error) {
      return sendError(res, 400, validation.error, validation.code);
    }
    const value = validation.value;
    const [result] = await pool.execute(
      `INSERT INTO destinations
       (name, name_km, province_id, category, description, description_km, image_url, map_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [value.name, value.name_km, value.province_id, value.category, value.description,
        value.description_km, value.image_url, value.map_url]
    );
    const [rows] = await pool.execute(destinationSelect + ' WHERE d.id = ?', [result.insertId]);
    return res.status(201).json(destinationObject(rows[0]));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.put('/destinations/:id', adminKey, async function (req, res) {
  try {
    if (!isPositiveInt(req.params.id)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const id = Number(req.params.id);
    const [existing] = await pool.execute('SELECT id FROM destinations WHERE id = ?', [id]);
    if (existing.length === 0) {
      return sendError(res, 404, 'Destination not found', ERROR_CODES.DESTINATION_NOT_FOUND);
    }
    const validation = await validateDestination(req.body, pool);
    if (validation.error) {
      return sendError(res, 400, validation.error, validation.code);
    }
    const value = validation.value;
    await pool.execute(
      `UPDATE destinations
       SET name = ?, name_km = ?, province_id = ?, category = ?, description = ?,
           description_km = ?, image_url = ?, map_url = ?
       WHERE id = ?`,
      [value.name, value.name_km, value.province_id, value.category, value.description,
        value.description_km, value.image_url, value.map_url, id]
    );
    const [rows] = await pool.execute(destinationSelect + ' WHERE d.id = ?', [id]);
    return res.status(200).json(destinationObject(rows[0]));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.delete('/destinations/:id', adminKey, async function (req, res) {
  try {
    if (!isPositiveInt(req.params.id)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const id = Number(req.params.id);
    const [existing] = await pool.execute('SELECT id FROM destinations WHERE id = ?', [id]);
    if (existing.length === 0) {
      return sendError(res, 404, 'Destination not found', ERROR_CODES.DESTINATION_NOT_FOUND);
    }
    const [bookings] = await pool.execute(
      'SELECT id FROM bookings WHERE destination_id = ? LIMIT 1',
      [id]
    );
    if (bookings.length > 0) {
      return sendError(
        res,
        409,
        'Destination has bookings and cannot be deleted',
        ERROR_CODES.DESTINATION_HAS_BOOKINGS
      );
    }
    await pool.execute('DELETE FROM destinations WHERE id = ?', [id]);
    return res.status(200).json({ message: 'Destination deleted' });
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

module.exports = router;
