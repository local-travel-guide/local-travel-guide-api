function sendError(res, status, message, code) {
  return res.status(status).json({ error: message, code });
}

function isoDateTime(value) {
  if (value instanceof Date) return value.toISOString();
  return new Date(value).toISOString();
}

module.exports = { isoDateTime, sendError };
