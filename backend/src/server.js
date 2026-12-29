require('dotenv').config();

const express = require('express');
const cors = require('cors');
const healthRoutes = require('./routes/health');
const provinceRoutes = require('./routes/provinces');
const destinationRoutes = require('./routes/destinations');
const reviewRoutes = require('./routes/reviews');
const guideRoutes = require('./routes/guides');
const bookingRoutes = require('./routes/bookings');
const authRoutes = require('./routes/auth');
const accountRoutes = require('./routes/account');
const favoriteRoutes = require('./routes/favorites');
const guidePortalRoutes = require('./routes/guidePortal');
const guideAccountRoutes = require('./routes/guideAccounts');
const customerAccountAdminRoutes = require('./routes/customerAccountAdmin');
const uploadRoutes = require('./routes/uploads');
const { ERROR_CODES } = require('./validators');
const { sendError } = require('./routeUtils');

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(cors({
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-Admin-Key', 'Authorization'],
  exposedHeaders: ['X-Total-Count']
}));
app.use(express.json({ limit: '100kb' }));

app.use('/api', healthRoutes);
app.use('/api', provinceRoutes);
app.use('/api', destinationRoutes);
app.use('/api', reviewRoutes);
app.use('/api', guideRoutes);
app.use('/api', authRoutes);
app.use('/api', accountRoutes);
app.use('/api', favoriteRoutes);
app.use('/api', guidePortalRoutes);
app.use('/api', guideAccountRoutes);
app.use('/api', customerAccountAdminRoutes);
app.use('/api', uploadRoutes);
app.use('/api', bookingRoutes);

app.use(function (req, res) {
  sendError(res, 404, 'Route not found', ERROR_CODES.ROUTE_NOT_FOUND);
});

app.use(function (error, req, res, next) {
  if (error instanceof SyntaxError && error.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Invalid JSON body', ERROR_CODES.INVALID_JSON);
  }
  if (error.type === 'entity.too.large') {
    return sendError(res, 400, 'Request body is too large', ERROR_CODES.INVALID_JSON);
  }

  console.error(error);
  sendError(res, 500, 'Internal server error', ERROR_CODES.INTERNAL_ERROR);
});

if (!process.env.ADMIN_KEY) {
  console.warn('ADMIN_KEY is not set; admin routes will reject all requests.');
}

app.listen(port, function () {
  console.log('Cambodia Travel Guide API running at http://localhost:' + port + '/api');
});

module.exports = app;
