const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const IMAGE_SIGNATURES = Object.freeze({
  'image/jpeg': function (buffer) {
    return buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
  },
  'image/png': function (buffer) {
    return buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  },
  'image/webp': function (buffer) {
    return buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP';
  }
});

function isSupportedImage(contentType) {
  return typeof contentType === 'string' &&
    Object.prototype.hasOwnProperty.call(IMAGE_SIGNATURES, contentType.toLowerCase());
}

function getImageExtension(contentType, buffer) {
  if (!Buffer.isBuffer(buffer)) return null;
  const mimeType = typeof contentType === 'string' ? contentType.toLowerCase() : '';
  const matchesSignature = IMAGE_SIGNATURES[mimeType];
  if (!matchesSignature || !matchesSignature(buffer)) return null;
  if (mimeType === 'image/jpeg') return '.jpg';
  if (mimeType === 'image/png') return '.png';
  return '.webp';
}

module.exports = {
  MAX_IMAGE_BYTES,
  getImageExtension,
  isSupportedImage
};
