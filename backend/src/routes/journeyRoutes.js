/**
 * Journey Routes
 * Public search and detailed journey endpoints, plus admin CRUD and driver assignment.
 */

const express = require('express');
const { body, param, query } = require('express-validator');
const {
  getJourneys,
  getJourneyById,
  createJourney,
  updateJourney,
  deleteJourney,
  assignDriver
} = require('../controllers/journeyController');
const { protect, authorizeRoles } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validator');

const router = express.Router();

const journeyValidation = [
  body('origin').trim().notEmpty().withMessage('Origin is required.').isLength({ max: 120 }),
  body('destination').trim().notEmpty().withMessage('Destination is required.').isLength({ max: 120 }),
  body('originCoords.lat').isFloat({ min: -90, max: 90 }).withMessage('Valid origin latitude required.'),
  body('originCoords.lng').isFloat({ min: -180, max: 180 }).withMessage('Valid origin longitude required.'),
  body('destinationCoords.lat').isFloat({ min: -90, max: 90 }).withMessage('Valid destination latitude required.'),
  body('destinationCoords.lng').isFloat({ min: -180, max: 180 }).withMessage('Valid destination longitude required.'),
  body('departureTime').isISO8601().withMessage('Valid departure timestamp is required.'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number.'),
  body('vehicle').isMongoId().withMessage('Valid vehicle ID is required.')
];

// Public search with optional query filters
router.get(
  '/',
  [
    query('origin').optional().trim().isLength({ max: 120 }),
    query('destination').optional().trim().isLength({ max: 120 }),
    query('date').optional().trim()
  ],
  handleValidationErrors,
  getJourneys
);

// Public single journey view
router.get(
  '/:id',
  param('id').isMongoId().withMessage('Invalid journey ID'),
  handleValidationErrors,
  getJourneyById
);

// Admin-only journey management
router.post(
  '/',
  protect,
  authorizeRoles('admin'),
  journeyValidation,
  handleValidationErrors,
  createJourney
);

router.put(
  '/:id',
  protect,
  authorizeRoles('admin'),
  param('id').isMongoId().withMessage('Invalid journey ID'),
  journeyValidation,
  handleValidationErrors,
  updateJourney
);

router.delete(
  '/:id',
  protect,
  authorizeRoles('admin'),
  param('id').isMongoId().withMessage('Invalid journey ID'),
  handleValidationErrors,
  deleteJourney
);

router.put(
  '/:id/assign-driver',
  protect,
  authorizeRoles('admin'),
  [
    param('id').isMongoId().withMessage('Invalid journey ID'),
    body('driverId').isMongoId().withMessage('Valid driver ID is required.')
  ],
  handleValidationErrors,
  assignDriver
);

module.exports = router;
