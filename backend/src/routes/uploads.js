const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const express = require('express');
const adminKey = require('../middleware/adminKey');
const { ERROR_CODES } = require('../validators');
const { sendError } = require('../routeUtils');
const {
  MAX_IMAGE_BYTES,
  getImageExtension,
  isSupportedImage
} = require('../imageUploads');

const router = express.Router();
const uploadDirectory = path.join(
  process.env.LOCALAPPDATA || os.homedir(),
  'CambodiaTravelGuide',
  'destination-uploads'
);

router.get('/uploads/destinations/:filename', async function (req, res) {
  try {
    const filename = req.params.filename;
    if (!/^[a-f0-9]{32}\.(jpg|png|webp)$/.test(filename)) {
      return sendError(res, 404, 'Image not found', ERROR_CODES.ROUTE_NOT_FOUND);
    }

    const imagePath = path.join(uploadDirectory, filename);
    const image = await fs.readFile(imagePath);
    const extension = path.extname(filename);
    const contentType = extension === '.jpg'
      ? 'image/jpeg'
      : extension === '.png'
        ? 'image/png'
        : 'image/webp';
    res.set('Content-Type', contentType);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(image);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return sendError(res, 404, 'Image not found', ERROR_CODES.ROUTE_NOT_FOUND);
    }
    console.error(error);
    return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
  }
});

router.post(
  '/admin/uploads/destinations',
  adminKey,
  express.raw({
    type: ['image/jpeg', 'image/png', 'image/webp'],
    limit: MAX_IMAGE_BYTES
  }),
  async function (req, res) {
    try {
      const contentType = (req.get('Content-Type') || '')
        .split(';')[0]
        .trim()
        .toLowerCase();
      if (!isSupportedImage(contentType)) {
        return sendError(
          res,
          400,
          'Image must be a JPEG, PNG or WebP file',
          ERROR_CODES.IMAGE_UPLOAD_TYPE_INVALID
        );
      }

      const extension = getImageExtension(contentType, req.body);
      if (!extension) {
        return sendError(
          res,
          400,
          'Image file content is invalid',
          ERROR_CODES.IMAGE_UPLOAD_INVALID
        );
      }

      const filename = crypto.randomBytes(16).toString('hex') + extension;
      await fs.mkdir(uploadDirectory, { recursive: true });
      await fs.writeFile(path.join(uploadDirectory, filename), req.body, { flag: 'wx' });
      return res.status(201).json({
        image_url: '/api/uploads/destinations/' + filename
      });
    } catch (error) {
      console.error(error);
      return sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
    }
  }
);

router.use(function (error, req, res, next) {
  if (error.type === 'entity.too.large') {
    return sendError(
      res,
      400,
      'Image must be 5 MB or smaller',
      ERROR_CODES.IMAGE_UPLOAD_TOO_LARGE
    );
  }
  return next(error);
});

module.exports = router;
