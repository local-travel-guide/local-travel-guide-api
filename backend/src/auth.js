const crypto = require('node:crypto');
const { promisify } = require('node:util');
const pool = require('./db');

const scrypt = promisify(crypto.scrypt);
const SESSION_DAYS = 14;
const PASSWORD_BYTES = 64;

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt, PASSWORD_BYTES, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024
  });
  return 'scrypt$' + salt.toString('hex') + '$' + hash.toString('hex');
}

async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt' ||
      !/^[a-f0-9]{32}$/i.test(parts[1]) ||
      !/^[a-f0-9]{128}$/i.test(parts[2])) {
    return false;
  }
  const salt = Buffer.from(parts[1], 'hex');
  const expected = Buffer.from(parts[2], 'hex');
  const actual = await scrypt(password, salt, PASSWORD_BYTES, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024
  });
  return crypto.timingSafeEqual(expected, actual);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function createSession(accountId) {
  await pool.execute('DELETE FROM auth_sessions WHERE expires_at <= UTC_TIMESTAMP()');
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await pool.execute(
    'INSERT INTO auth_sessions (account_id, token_hash, expires_at) VALUES (?, ?, ?)',
    [accountId, hashToken(token), expiresAt]
  );
  return { token, expires_at: expiresAt.toISOString() };
}

function publicAccount(account) {
  return {
    id: Number(account.id),
    role: account.role,
    email: account.email,
    display_name: account.display_name,
    customer_phone: account.customer_phone,
    guide_id: account.guide_id === null ? null : Number(account.guide_id),
    must_change_password: Number(account.must_change_password) === 1
  };
}

module.exports = {
  createSession,
  hashPassword,
  hashToken,
  publicAccount,
  verifyPassword
};
