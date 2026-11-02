/**
 * Tracking Routes
 * Express routes for real-time location updates and map telemetry queries.
 */

const express = require('express');
const { body, param } = require('express-validator');
const { postLocation, getLatestLocation } = require('../controllers/trackingController');
const { protect, authorizeRoles } = require('../middleware/auth');
const { trackingLimiter } = require('../middleware/rateLimiter');
const { handleValidationErrors } = require('../middleware/validator');

const router = express.Router();

router.use(protect);

// Driver sends GPS coordinates (rate limited 1 per 3 seconds per driver)
router.post(
  '/:journeyId',
  authorizeRoles('driver'),
  trackingLimiter,
  [
    param('journeyId').isMongoId().withMessage('Invalid journey ID'),
    body('lat').isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90.'),
    body('lng').isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180.')
  ],
  handleValidationErrors,
  postLocation
);

// Customer with confirmed booking or Admin/Driver views latest position
router.get(
  '/:journeyId/latest',
  param('journeyId').isMongoId().withMessage('Invalid journey ID'),
  handleValidationErrors,
  getLatestLocation
);

module.exports = router;
