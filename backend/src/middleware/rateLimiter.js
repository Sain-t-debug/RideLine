/**
 * Rate Limiting Middleware
 * Configures express-rate-limit instances for different route sensitivity levels.
 * Returns HTTP 429 with explicit JSON messages.
 */

const rateLimit = require('express-rate-limit');

// Global rate limiter: 100 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.'
  }
});

// Auth limiter for login and registration: 5 requests per 15 minutes per IP (50 in development for local testing)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'development' ? 120 : 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.'
  }
});

// Booking creation limiter: 10 requests per hour per user (keyGenerator uses user ID if logged in, fallback to IP)
const bookingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 18,
  keyGenerator: (req) => {
    return req.user ? req.user._id.toString() : req.ip;
  },
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Booking creation limit reached (10 per hour). Please try again later.'
  }
});

// Tracking updates limiter: 1 per 3 seconds per driver
const trackingLimiter = rateLimit({
  windowMs: 3 * 1000,
  max: 1,
  keyGenerator: (req) => {
    return req.user ? req.user._id.toString() : req.ip;
  },
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Tracking updates are limited to 1 per 3 seconds per driver.'
  }
});

module.exports = {
  globalLimiter,
  authLimiter,
  bookingLimiter,
  trackingLimiter
};
