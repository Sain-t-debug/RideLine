/**
 * Booking Routes
 * Express routes for creating, listing, confirming, cancelling, and updating payment for bookings.
 */

const express = require('express');
const { body, param } = require('express-validator');
const {
  createBooking,
  getMyBookings,
  getAllBookings,
  confirmBooking,
  cancelBooking,
  markBookingPaid
} = require('../controllers/bookingController');
const { protect, authorizeRoles } = require('../middleware/auth');
const { bookingLimiter } = require('../middleware/rateLimiter');
const { handleValidationErrors } = require('../middleware/validator');

const router = express.Router();

const createBookingValidation = [
  body('journey').isMongoId().withMessage('Valid journey ID is required.'),
  body('seats').optional().isInt({ min: 1 }).withMessage('Seats must be a positive integer.'),
  body('cargoDescription').optional().trim().isLength({ max: 500 }).withMessage('Cargo description cannot exceed 500 characters.'),
  body('paymentMethod').optional().isIn(['cash', 'pay_on_boarding']).withMessage('Payment method must be cash or pay_on_boarding.')
];

router.use(protect);

// Customer endpoints
router.post(
  '/',
  authorizeRoles('customer'),
  bookingLimiter,
  createBookingValidation,
  handleValidationErrors,
  createBooking
);

router.get(
  '/mine',
  authorizeRoles('customer'),
  getMyBookings
);

// Admin listing
router.get(
  '/',
  authorizeRoles('admin'),
  getAllBookings
);

// State transitions
router.put(
  '/:id/confirm',
  authorizeRoles('admin'),
  param('id').isMongoId().withMessage('Invalid booking ID'),
  handleValidationErrors,
  confirmBooking
);

router.put(
  '/:id/cancel',
  param('id').isMongoId().withMessage('Invalid booking ID'),
  handleValidationErrors,
  cancelBooking
);

router.put(
  '/:id/paid',
  authorizeRoles('admin', 'driver'),
  param('id').isMongoId().withMessage('Invalid booking ID'),
  handleValidationErrors,
  markBookingPaid
);

module.exports = router;
