/**
 * Validation Error Handler Middleware
 * Extracts express-validator results and returns 400 with descriptive error messages.
 */

const { validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg
    }));

    return res.status(400).json({
      success: false,
      message: extractedErrors[0]?.message || 'Validation failed.',
      errors: extractedErrors
    });
  }
  next();
};

module.exports = { handleValidationErrors };
