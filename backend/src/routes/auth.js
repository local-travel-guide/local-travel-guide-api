const express = require('express');
const pool = require('../db');
const {
  createSession,
  hashPassword,
  publicAccount,
  verifyPassword
} = require('../auth');
const { ERROR_CODES, trimString } = require('../validators');
const { requireAccount } = require('../middleware/requireAccount');
const { sendError } = require('../routeUtils');

const router = express.Router();
const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const phonePattern = /^[0-9+ -]+$/;

function cleanEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function validPhone(value) {
  const digits = value.match(/\d/g) || [];
  return phonePattern.test(value) && digits.length >= 8 && digits.length <= 20;
}

async function respondWithSession(res, status, account) {
  const session = await createSession(account.id);
  return res.set('Cache-Control', 'no-store').status(status).json({
    token: session.token,
    expires_at: session.expires_at,
    account: publicAccount(account)
  });
}

router.post('/auth/register', async function (req, res) {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};
    const email = cleanEmail(body.email);
    const displayName = trimString(body.display_name);
    const phone = trimString(body.customer_phone);
    const password = body.password;

    if (!email || email.length > 254 || !emailPattern.test(email)) {
      return sendError(res, 400, 'Email address is not valid', ERROR_CODES.ACCOUNT_EMAIL_INVALID);
    }
    if (typeof displayName !== 'string' || !displayName ||
        displayName.length > 100 || typeof phone !== 'string' || !validPhone(phone)) {
      return sendError(res, 400, 'Name or phone number is not valid', ERROR_CODES.ACCOUNT_DETAILS_INVALID);
    }
    if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
      return sendError(res, 400, 'Password must be 12 to 128 characters', ERROR_CODES.ACCOUNT_PASSWORD_INVALID);
    }

    const passwordHash = await hashPassword(password);
    let result;
    try {
      [result] = await pool.execute(
        `INSERT INTO accounts
         (email, password_hash, role, display_name, customer_phone)
         VALUES (?, ?, 'customer', ?, ?)`,
        [email, passwordHash, displayName, phone]
      );
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return sendError(res, 409, 'An account already uses this email', ERROR_CODES.ACCOUNT_EMAIL_EXISTS);
      }
      throw error;
    }
    return await respondWithSession(res, 201, {
      id: result.insertId,
      role: 'customer',
      email,
      display_name: displayName,
      customer_phone: phone,
      guide_id: null
    });
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.post('/auth/login', async function (req, res) {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};
    const email = cleanEmail(body.email);
    const password = body.password;
    if (!email || email.length > 254 || !emailPattern.test(email) ||
        typeof password !== 'string' || password.length > 128) {
      return sendError(res, 401, 'Email or password is incorrect', ERROR_CODES.AUTH_CREDENTIALS_INVALID);
    }
    const [rows] = await pool.execute(
      `SELECT a.id, a.email, a.password_hash, a.role, a.display_name,
              a.customer_phone, a.guide_id, a.is_active, a.must_change_password,
              g.full_name AS guide_name, g.is_active AS guide_active
       FROM accounts a
       LEFT JOIN guides g ON g.id = a.guide_id
       WHERE a.email = ?`,
      [email]
    );
    const account = rows[0];
    if (!account || Number(account.is_active) !== 1 ||
        (account.role === 'guide' && Number(account.guide_active) !== 1) ||
        !(await verifyPassword(password, account.password_hash))) {
      return sendError(res, 401, 'Email or password is incorrect', ERROR_CODES.AUTH_CREDENTIALS_INVALID);
    }
    account.display_name = account.display_name || account.guide_name;
    return await respondWithSession(res, 200, account);
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.get('/auth/me', requireAccount, async function (req, res) {
  try {
    const [rows] = await pool.execute(
      `SELECT a.id, a.email, a.role, a.display_name, a.customer_phone, a.guide_id,
              a.must_change_password,
              g.full_name AS guide_name
       FROM accounts a
       LEFT JOIN guides g ON g.id = a.guide_id
       WHERE a.id = ?`,
      [req.auth.id]
    );
    if (!rows.length) {
      return sendError(res, 401, 'Sign in is required', ERROR_CODES.AUTH_REQUIRED);
    }
    rows[0].display_name = rows[0].display_name || rows[0].guide_name;
    return res.set('Cache-Control', 'no-store').status(200).json(publicAccount(rows[0]));
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.post('/auth/password', requireAccount, async function (req, res) {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};
    if (typeof body.current_password !== 'string' ||
        typeof body.new_password !== 'string' ||
        body.new_password.length < 12 ||
        body.new_password.length > 128) {
      return sendError(res, 400, 'New password must be 12 to 128 characters', ERROR_CODES.ACCOUNT_PASSWORD_INVALID);
    }
    const [rows] = await pool.execute(
      'SELECT password_hash FROM accounts WHERE id = ? AND is_active = 1',
      [req.auth.id]
    );
    if (!rows.length || !(await verifyPassword(body.current_password, rows[0].password_hash))) {
      return sendError(res, 401, 'Current password is incorrect', ERROR_CODES.AUTH_CREDENTIALS_INVALID);
    }
    const passwordHash = await hashPassword(body.new_password);
    await pool.execute(
      'UPDATE accounts SET password_hash = ?, must_change_password = 0 WHERE id = ?',
      [passwordHash, req.auth.id]
    );
    await pool.execute(
      'DELETE FROM auth_sessions WHERE account_id = ? AND id <> ?',
      [req.auth.id, req.auth.session_id]
    );
    return res.status(200).json({ message: 'Password updated' });
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.post('/auth/logout', requireAccount, async function (req, res) {
  try {
    await pool.execute('DELETE FROM auth_sessions WHERE id = ?', [req.auth.session_id]);
    return res.status(200).json({ message: 'Signed out' });
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

module.exports = router;
