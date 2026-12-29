const pool = require('../db');
const { hashToken } = require('../auth');
const { ERROR_CODES } = require('../validators');
const { sendError } = require('../routeUtils');

async function requireAccount(req, res, next) {
  try {
    const authorization = req.get('Authorization') || '';
    const match = /^Bearer ([A-Za-z0-9_-]{40,})$/.exec(authorization);
    if (!match) {
      return sendError(res, 401, 'Sign in is required', ERROR_CODES.AUTH_REQUIRED);
    }

    const [rows] = await pool.execute(
      `SELECT s.id AS session_id, a.id, a.email, a.role, a.display_name,
              a.customer_phone, a.guide_id, a.is_active, a.must_change_password,
              g.full_name AS guide_name, g.is_active AS guide_active
       FROM auth_sessions s
       JOIN accounts a ON a.id = s.account_id
       LEFT JOIN guides g ON g.id = a.guide_id
       WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()`,
      [hashToken(match[1])]
    );
    if (rows.length === 0 || Number(rows[0].is_active) !== 1 ||
        (rows[0].role === 'guide' && Number(rows[0].guide_active) !== 1)) {
      return sendError(res, 401, 'Sign in is required', ERROR_CODES.AUTH_REQUIRED);
    }

    const account = rows[0];
    req.auth = {
      id: Number(account.id),
      role: account.role,
      email: account.email,
      display_name: account.display_name || account.guide_name,
      customer_phone: account.customer_phone,
      guide_id: account.guide_id === null ? null : Number(account.guide_id),
      must_change_password: Number(account.must_change_password) === 1,
      session_id: Number(account.session_id)
    };
    return next();
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
}

function requireRole(role) {
  return function (req, res, next) {
    if (req.auth && req.auth.must_change_password) {
      return sendError(res, 401, 'Change your temporary password before continuing', ERROR_CODES.PASSWORD_CHANGE_REQUIRED);
    }
    if (!req.auth || req.auth.role !== role) {
      return sendError(res, 401, 'This account cannot access this area', ERROR_CODES.ACCOUNT_ROLE_INVALID);
    }
    return next();
  };
}

module.exports = { requireAccount, requireRole };
