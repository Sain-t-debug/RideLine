/**
 * User Routes
 * Administrative routes for driver management.
 */

const express = require('express');
const { body } = require('express-validator');
const { getDrivers, createDriver } = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middleware/auth');
const { blockDisposableEmail } = require('../middleware/disposableEmail');
const { handleValidationErrors } = require('../middleware/validator');

const router = express.Router();

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

const driverValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Driver name is required.')
    .isLength({ max: 100 }),
  body('email')
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage('A valid driver email is required.')
    .isLength({ max: 254 }),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Driver phone number is required.')
    .isLength({ max: 30 }),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long.')
    .matches(passwordRegex)
    .withMessage('Password must contain upper, lower, number, and symbol.')
];

router.use(protect);
router.use(authorizeRoles('admin'));

router.get('/drivers', getDrivers);
router.post('/drivers', driverValidation, handleValidationErrors, blockDisposableEmail, createDriver);

module.exports = router;
