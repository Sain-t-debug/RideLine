/**
 * Driver Routes
 * Routes accessible only by authenticated drivers.
 */

const express = require('express');
const { body, param } = require('express-validator');
const { getDriverJourneys, updateDriverJourneyStatus } = require('../controllers/driverController');
const { protect, authorizeRoles } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validator');

const router = express.Router();

router.use(protect);
router.use(authorizeRoles('driver'));

router.get('/journeys', getDriverJourneys);

router.put(
  '/journeys/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid journey ID'),
    body('action').isIn(['accept', 'start', 'arrive']).withMessage('Action must be accept, start, or arrive.')
  ],
  handleValidationErrors,
  updateDriverJourneyStatus
);

module.exports = router;
