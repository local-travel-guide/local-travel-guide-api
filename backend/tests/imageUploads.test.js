const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getImageExtension,
  isSupportedImage
} = require('../src/imageUploads');

test('image uploads accept only supported MIME types and matching signatures', function () {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0x00]);
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const webp = Buffer.from('RIFF0000WEBP', 'ascii');

  assert.equal(getImageExtension('image/jpeg', jpeg), '.jpg');
  assert.equal(getImageExtension('image/png', png), '.png');
  assert.equal(getImageExtension('image/webp', webp), '.webp');
  assert.equal(isSupportedImage('image/svg+xml'), false);
  assert.equal(getImageExtension('image/png', jpeg), null);
});

