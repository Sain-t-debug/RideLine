/**
 * Express Application Setup
 * Configures security headers, rate limiting, sanitization, CORS, cookies, and route handlers.
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');

const { globalLimiter } = require('./middleware/rateLimiter');
const { validateCsrfHeader } = require('./middleware/csrf');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const journeyRoutes = require('./routes/journeyRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const userRoutes = require('./routes/userRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const driverRoutes = require('./routes/driverRoutes');
const trackingRoutes = require('./routes/trackingRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Enable reverse proxy trust for deployments (Render, Railway, Heroku, AWS, Vercel, Nginx)
app.set('trust proxy', 1);

// Set security HTTP headers with CSP configured for OpenStreetMap Leaflet tiles
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https://*.tile.openstreetmap.org", "https://unpkg.com"],
        connectSrc: ["'self'", "*"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

// CORS configuration: support single or comma-separated origins with credentials
const defaultDevOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5000',
  'http://127.0.0.1:5000',
  'http://localhost:3000',
  'https://ride-line.onrender.com'
];

const envOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((u) => u.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(new Set([...defaultDevOrigins, ...envOrigins]));

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin) return callback(null, true);

      const normalizedOrigin = origin.replace(/\/+$/, '');
      const isAllowed =
        allowedOrigins.includes(normalizedOrigin) ||
        allowedOrigins.includes('*') ||
        (process.env.NODE_ENV !== 'production' &&
          (normalizedOrigin.includes('localhost') || normalizedOrigin.includes('127.0.0.1')));

      if (isAllowed) {
        callback(null, true);
      } else {
        callback(new Error(`Blocked by CORS policy: origin ${origin} is not allowed`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Auth-Tab']
  })
);

// Morgan request logging (excluding body payloads to avoid token/credential leaks)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('short'));
}

// Body parsers with 10kb limit to prevent payload floods
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Cookie parser for reading accessToken and refreshToken cookies
app.use(cookieParser());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Prevent HTTP parameter pollution
app.use(hpp());

// Apply global rate limiting (100 requests per 15 minutes per IP)
app.use(globalLimiter);

// CSRF Defense: Require X-Requested-With header on state-changing methods (POST, PUT, PATCH, DELETE)
app.use(validateCsrfHeader);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ success: true, app: 'Rideline API', status: 'healthy', timestamp: new Date() });
});

// Mount modular routes
app.use('/api/auth', authRoutes);
app.use('/api/journeys', journeyRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/admin', adminRoutes);

// Serve frontend static build in production (supports single-service unified deployment)
const frontendDistPath = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// Catch 404 for unknown API routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource not found: ${req.method} ${req.originalUrl}`
  });
});

// Central error handler
app.use(errorHandler);

module.exports = app;
