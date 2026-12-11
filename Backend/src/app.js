const path = require('path');

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const routes = require('./routes');
const { notFound } = require('./middleware/notFound');
const { errorHandler } = require('./middleware/errorHandler');
const { getCorsOrigins } = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimiters');

const app = express();

// Hosting: when the server sits behind a proxy ("front door"), TRUST_PROXY
// tells it how many there are, so limits see each visitor's real address.
// Unset (the default) on your own computer.
const trustProxy = (process.env.TRUST_PROXY || '').trim();
if (trustProxy) {
  app.set('trust proxy', /^\d+$/.test(trustProxy) ? Number(trustProxy) : trustProxy);
}

const allowedOrigins = getCorsOrigins();

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      // Dev: allow any localhost / 127.0.0.1 port (Vite may use 5173, 5174, 5175, …)
      if (process.env.NODE_ENV !== 'production') {
        if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
          return callback(null, true);
        }
      }
      return callback(new Error('Not allowed by CORS'));
    },
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Public payment provider logos (non-sensitive marketing assets)
// Payment proof screenshots are NOT public: admins open them through a
// short-lived signed link (GET /api/files/download).
app.use('/uploads/payment-logos', express.static(path.join(__dirname, '../uploads/payment-logos')));

// cPanel Node mounts the app under a URL path (e.g. /api); set API_PREFIX=/ there.
const apiPrefix = (process.env.API_PREFIX ?? '/api').trim() || '/';
app.use(apiPrefix, apiLimiter, routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
