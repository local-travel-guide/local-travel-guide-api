const { ERROR_CODES } = require('../validators');
const { sendError } = require('../routeUtils');

function adminKey(req, res, next) {
  const expected = process.env.ADMIN_KEY;
  const supplied = req.get('X-Admin-Key');
  if (!expected || !supplied || supplied !== expected) {
    return sendError(
      res,
      401,
      'Admin key is missing or wrong',
      ERROR_CODES.UNAUTHORIZED
    );
  }
  return next();
}

module.exports = adminKey;
