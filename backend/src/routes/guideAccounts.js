const crypto = require('node:crypto');
const express = require('express');
const pool = require('../db');
const adminKey = require('../middleware/adminKey');
const { hashPassword } = require('../auth');
const { ERROR_CODES, isPositiveInt } = require('../validators');
const { sendError } = require('../routeUtils');

const router = express.Router();
const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

router.post('/admin/guides/:id/account', adminKey, async function (req, res) {
  try {
    if (!isPositiveInt(req.params.id)) {
      return sendError(res, 400, 'id must be a positive number', ERROR_CODES.ID_INVALID);
    }
    const guideId = Number(req.params.id);
    const [guides] = await pool.execute(
      'SELECT id, full_name, is_active, is_demo FROM guides WHERE id = ?',
      [guideId]
    );
    if (!guides.length) {
      return sendError(res, 404, 'Guide not found', ERROR_CODES.GUIDE_NOT_FOUND);
    }
    const email = req.body && typeof req.body.email === 'string'
      ? req.body.email.trim().toLowerCase()
      : '';
    if (!email || email.length > 254 || !emailPattern.test(email)) {
      return sendError(res, 400, 'Email address is not valid', ERROR_CODES.ACCOUNT_EMAIL_INVALID);
    }
    if (Number(guides[0].is_demo) === 1) {
      return sendError(
        res,
        409,
        'Fictional demo guides cannot receive login accounts',
        ERROR_CODES.GUIDE_DEMO_ACCOUNT_BLOCKED
      );
    }
    if (Number(guides[0].is_active) !== 1) {
      return sendError(res, 409, 'Inactive guides cannot receive login accounts', ERROR_CODES.GUIDE_ACCOUNT_INACTIVE);
    }
    const [existing] = await pool.execute(
      'SELECT id FROM accounts WHERE guide_id = ?',
      [guideId]
    );
    if (existing.length) {
      return sendError(res, 409, 'This guide already has a login account', ERROR_CODES.GUIDE_ACCOUNT_EXISTS);
    }

    const temporaryPassword = crypto.randomBytes(18).toString('base64url');
    const passwordHash = await hashPassword(temporaryPassword);
    try {
      await pool.execute(
        `INSERT INTO accounts
         (email, password_hash, role, guide_id, must_change_password)
         VALUES (?, ?, 'guide', ?, 1)`,
        [email, passwordHash, guideId]
      );
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        const [accountRows] = await pool.execute(
          'SELECT guide_id FROM accounts WHERE guide_id = ?',
          [guideId]
        );
        if (accountRows.length) {
          return sendError(res, 409, 'This guide already has a login account', ERROR_CODES.GUIDE_ACCOUNT_EXISTS);
        }
        return sendError(res, 409, 'An account already uses this email', ERROR_CODES.ACCOUNT_EMAIL_EXISTS);
      }
      throw error;
    }
    return res.set('Cache-Control', 'no-store').status(201).json({
      guide_id: guideId,
      guide_name: guides[0].full_name,
      email,
      temporary_password: temporaryPassword
    });
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

module.exports = router;
