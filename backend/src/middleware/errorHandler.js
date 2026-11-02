/**
 * Central Error Handler Middleware
 * Normalizes error responses and prevents information leakage in production.
 */

const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  // Log error message safely without logging full request bodies or sensitive headers
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err.message);

  res.status(statusCode).json({
    success: false,
    message: isProduction && statusCode === 500 ? 'An unexpected server error occurred.' : err.message,
    ...(isProduction ? {} : { stack: err.stack })
  });
};

module.exports = errorHandler;
