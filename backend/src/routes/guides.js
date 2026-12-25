const express = require('express');
const pool = require('../db');
const adminKey = require('../middleware/adminKey');
const {
  ERROR_CODES,
  isPositiveInt,
  isValidDate,
  LANGUAGE_CODES,
  trimString,
  validateGuide,
  todayInCambodia
} = require('../validators');
const { sendError } = require('../routeUtils');

const router = express.Router();
const guideSelect = `
  SELECT g.id, g.full_name, g.full_name_km, g.province_id,
         p.name AS province_name, p.name_km AS province_name_km,
         g.languages, g.years_experience, g.bio_en, g.bio_km,
         g.price_half_day, g.price_full_day, g.multi_day_discount_percent,
         g.is_active, g.is_demo, NULL AS available
  FROM guides g
  JOIN provinces p ON p.id = g.province_id
`;

function guideObject(row) {
  return {
    id: Number(row.id),
    full_name: row.full_name,
    full_name_km: row.full_name_km,
    province_id: Number(row.province_id),
    province_name: row.province_name,
    province_name_km: row.province_name_km,
    languages: row.languages ? row.languages.split(',') : [],
    years_experience: Number(row.years_experience),
    bio_en: row.bio_en,
    bio_km: row.bio_km,
    price_half_day: Number(row.price_half_day),
    price_full_day: Number(row.price_full_day),
    multi_day_discount_percent: Number(row.multi_day_discount_percent),
    is_active: Number(row.is_active) === 1,
    is_demo: Number(row.is_demo) === 1,
    available: row.available === null ? null : Boolean(Number(row.available))
  };
}

async function getGuide(id) {
  const [rows] = await pool.execute(guideSelect + ' WHERE g.id = ?', [id]);
  return rows.length ? guideObject(rows[0]) : null;
}

function dateQueryError(res, message, code) {
  return sendError(res, 400, message, code);
}

router.get('/guides', async function (req, res) {
  try {
    const province = typeof req.query.province === 'string'
      ? req.query.province.trim()
      : req.query.province;
    const language = typeof req.query.language === 'string'
      ? req.query.language.trim()
      : req.query.language;
    const rawSort = typeof req.query.sort === 'string' ? req.query.sort.trim() : req.query.sort;
    const sort = rawSort === undefined || rawSort === '' ? 'name' : rawSort;
    if (province !== undefined && province !== '' &&
        (typeof province !== 'string' || !/^\d+$/.test(province) ||
         !Number.isSafeInteger(Number(province)))) {
      return sendError(res, 400, 'province must be a number', ERROR_CODES.PROVINCE_QUERY_INVALID);
    }
    if (language !== undefined && language !== '' &&
        (typeof language !== 'string' || !LANGUAGE_CODES.includes(language))) {
      return sendError(res, 400, 'language is not valid', ERROR_CODES.LANGUAGE_INVALID);
    }
    if (typeof sort !== 'string' || !['price', 'experience', 'name'].includes(sort)) {
      return sendError(res, 400, 'sort must be price, experience or name', ERROR_CODES.SORT_INVALID);
    }

    const hasDate = req.query.date !== undefined;
    let startDate = null;
    let endDate = null;
    let session = null;
    if (hasDate) {
      startDate = typeof req.query.date === 'string' ? req.query.date.trim() : req.query.date;
      if (!isValidDate(startDate)) {
        return dateQueryError(res, 'date must be a date like 2027-01-31', ERROR_CODES.DATE_INVALID);
      }
      if (startDate < todayInCambodia()) {
        return dateQueryError(res, 'date cannot be in the past', ERROR_CODES.DATE_IN_PAST);
      }
      endDate = req.query.end_date === undefined || req.query.end_date === ''
        ? startDate
        : typeof req.query.end_date === 'string' ? req.query.end_date.trim() : req.query.end_date;
      if (!isValidDate(endDate)) {
        return dateQueryError(res, 'end_date must be a date like 2027-01-31', ERROR_CODES.DATE_INVALID);
      }
      if (endDate < startDate) {
        return dateQueryError(res, 'end_date cannot be before date', ERROR_CODES.DATE_ORDER_INVALID);
      }
      session = req.query.session === undefined || req.query.session === ''
        ? 'full_day'
        : typeof req.query.session === 'string' ? req.query.session.trim() : req.query.session;
      if (typeof session !== 'string' || !['morning', 'afternoon', 'full_day'].includes(session)) {
        return dateQueryError(
          res,
          'session must be morning, afternoon or full_day',
          ERROR_CODES.SESSION_INVALID
        );
      }
    }

    let sql = `
      SELECT g.id, g.full_name, g.full_name_km, g.province_id,
             p.name AS province_name, p.name_km AS province_name_km,
             g.languages, g.years_experience, g.bio_en, g.bio_km,
             g.price_half_day, g.price_full_day, g.multi_day_discount_percent,
             g.is_active, g.is_demo,
    `;
    const values = [];
    if (hasDate) {
      sql += `NOT EXISTS (
        SELECT 1 FROM bookings b
        WHERE b.guide_id = g.id
          AND b.status IN ('pending', 'confirmed')
          AND b.start_date <= ?
          AND b.end_date >= ?
          AND (b.session = 'full_day' OR ? = 'full_day' OR b.session = ?)
      ) AS available
      `;
      values.push(endDate, startDate, session, session);
    } else {
      sql += 'NULL AS available ';
    }
    sql += 'FROM guides g JOIN provinces p ON p.id = g.province_id WHERE g.is_active = 1';
    if (province !== undefined && province !== '') {
      sql += ' AND g.province_id = ?';
      values.push(Number(province));
    }
    if (language !== undefined && language !== '') {
      sql += ' AND FIND_IN_SET(?, g.languages) > 0';
      values.push(language);
    }
    const sortSql = sort === 'price'
      ? 'g.price_full_day ASC, g.full_name ASC'
      : sort === 'experience'
        ? 'g.years_experience DESC, g.full_name ASC'
        : 'g.full_name ASC';
    sql += ' ORDER BY ' + (hasDate ? 'available DESC, ' : '') + sortSql;
    const [rows] = await pool.execute(sql, values);
    return res.status(200).json(rows.map(guideObject));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.get('/guides/admin', adminKey, async function (req, res) {
  try {
    const [rows] = await pool.execute(`
      SELECT g.id, g.full_name, g.full_name_km, g.province_id,
             p.name AS province_name, p.name_km AS province_name_km,
             g.languages, g.years_experience, g.bio_en, g.bio_km,
             g.price_half_day, g.price_full_day, g.multi_day_discount_percent,
             g.is_active, g.is_demo,
             EXISTS (SELECT 1 FROM accounts a WHERE a.guide_id = g.id) AS has_login,
             NULL AS available
      FROM guides g
      JOIN provinces p ON p.id = g.province_id
      ORDER BY g.full_name ASC
    `);
    return res.status(200).json(rows.map(function (row) {
      return Object.assign(guideObject(row), {
        is_demo: Number(row.is_demo) === 1,
        has_login: Number(row.has_login) === 1
      });
    }));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.get('/guides/:id', async function (req, res) {
  try {
    if (!isPositiveInt(req.params.id)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const guide = await getGuide(Number(req.params.id));
    if (!guide) return sendError(res, 404, 'Guide not found', ERROR_CODES.GUIDE_NOT_FOUND);
    return res.status(200).json(guide);
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.post('/guides', adminKey, async function (req, res) {
  try {
    const validation = await validateGuide(req.body, pool, false);
    if (validation.error) return sendError(res, 400, validation.error, validation.code);
    const value = validation.value;
    const [result] = await pool.execute(
      `INSERT INTO guides
       (full_name, full_name_km, province_id, languages, years_experience, bio_en, bio_km,
        price_half_day, price_full_day, multi_day_discount_percent, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [value.full_name, value.full_name_km, value.province_id, value.languages_csv,
        value.years_experience, value.bio_en, value.bio_km, value.price_half_day,
        value.price_full_day, value.multi_day_discount_percent, value.is_active ? 1 : 0]
    );
    return res.status(201).json(await getGuide(result.insertId));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.put('/guides/:id', adminKey, async function (req, res) {
  try {
    if (!isPositiveInt(req.params.id)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const id = Number(req.params.id);
    const [existing] = await pool.execute('SELECT id FROM guides WHERE id = ?', [id]);
    if (existing.length === 0) {
      return sendError(res, 404, 'Guide not found', ERROR_CODES.GUIDE_NOT_FOUND);
    }
    const validation = await validateGuide(req.body, pool, true);
    if (validation.error) return sendError(res, 400, validation.error, validation.code);
    const value = validation.value;
    await pool.execute(
      `UPDATE guides
       SET full_name = ?, full_name_km = ?, province_id = ?, languages = ?,
           years_experience = ?, bio_en = ?, bio_km = ?, price_half_day = ?,
           price_full_day = ?, multi_day_discount_percent = ?, is_active = ?
       WHERE id = ?`,
      [value.full_name, value.full_name_km, value.province_id, value.languages_csv,
        value.years_experience, value.bio_en, value.bio_km, value.price_half_day,
        value.price_full_day, value.multi_day_discount_percent, value.is_active ? 1 : 0, id]
    );
    return res.status(200).json(await getGuide(id));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.delete('/guides/:id', adminKey, async function (req, res) {
  try {
    if (!isPositiveInt(req.params.id)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const id = Number(req.params.id);
    const [existing] = await pool.execute('SELECT id FROM guides WHERE id = ?', [id]);
    if (existing.length === 0) {
      return sendError(res, 404, 'Guide not found', ERROR_CODES.GUIDE_NOT_FOUND);
    }
    const [bookings] = await pool.execute(
      'SELECT id FROM bookings WHERE guide_id = ? LIMIT 1',
      [id]
    );
    if (bookings.length > 0) {
      return sendError(
        res,
        409,
        'Guide has bookings; set is_active to false instead',
        ERROR_CODES.GUIDE_HAS_BOOKINGS
      );
    }
    await pool.execute('DELETE FROM guides WHERE id = ?', [id]);
    return res.status(200).json({ message: 'Guide deleted' });
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

module.exports = router;
