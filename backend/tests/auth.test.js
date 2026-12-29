const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword } = require('../src/auth');

test('password hashes verify without storing the original password', async function () {
  const password = 'Long enough demo password 2027';
  const encoded = await hashPassword(password);

  assert.notEqual(encoded, password);
  assert.match(encoded, /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/);
  assert.equal(await verifyPassword(password, encoded), true);
  assert.equal(await verifyPassword('a different password', encoded), false);
});

test('password verification rejects malformed stored hashes', async function () {
  assert.equal(await verifyPassword('anything', 'not-a-password-hash'), false);
});
