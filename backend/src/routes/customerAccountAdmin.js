const crypto = require('node:crypto');
const express = require('express');
const pool = require('../db');
const adminKey = require('../middleware/adminKey');
const { hashPassword } = require('../auth');
const { ERROR_CODES } = require('../validators');
const { sendError } = require('../routeUtils');

const router = express.Router();
const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

router.post('/admin/accounts/customer-password', adminKey, async function (req, res) {
  const email = req.body && typeof req.body.email === 'string'
    ? req.body.email.trim().toLowerCase()
    : '';
  if (!email || email.length > 254 || !emailPattern.test(email)) {
    return sendError(res, 400, 'Email address is not valid', ERROR_CODES.ACCOUNT_EMAIL_INVALID);
  }

  let connection;
  let transactionStarted = false;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [accounts] = await connection.execute(
      'SELECT id, is_active FROM accounts WHERE email = ? AND role = ? FOR UPDATE',
      [email, 'customer']
    );
    if (!accounts.length) {
      await connection.rollback();
      transactionStarted = false;
      return sendError(res, 404, 'Customer account not found', ERROR_CODES.CUSTOMER_ACCOUNT_NOT_FOUND);
    }
    if (Number(accounts[0].is_active) !== 1) {
      await connection.rollback();
      transactionStarted = false;
      return sendError(res, 409, 'Customer account is inactive', ERROR_CODES.CUSTOMER_ACCOUNT_INACTIVE);
    }

    const temporaryPassword = crypto.randomBytes(18).toString('base64url');
    const passwordHash = await hashPassword(temporaryPassword);
    await connection.execute(
      'UPDATE accounts SET password_hash = ?, must_change_password = 1 WHERE id = ?',
      [passwordHash, accounts[0].id]
    );
    await connection.execute(
      'DELETE FROM auth_sessions WHERE account_id = ?',
      [accounts[0].id]
    );
    await connection.commit();
    transactionStarted = false;

    return res.set('Cache-Control', 'no-store').status(200).json({
      email,
      temporary_password: temporaryPassword
    });
  } catch (error) {
    if (connection && transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(rollbackError);
      }
    }
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
