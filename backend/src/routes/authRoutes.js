/**
 * Auth Routes
 * Express routes for customer registration, session login, refresh, logout, and profile fetch.
 */

const express = require('express');
const { body } = require('express-validator');
const { register, login, logout, refresh, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { blockDisposableEmail } = require('../middleware/disposableEmail');
const { handleValidationErrors } = require('../middleware/validator');

const router = express.Router();

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

// Validation rules for customer registration
const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters.'),
  body('email')
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .isLength({ max: 254 })
    .withMessage('Email cannot exceed 254 characters.'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.')
    .isLength({ max: 30 })
    .withMessage('Phone number cannot exceed 30 characters.'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long.')
    .matches(passwordRegex)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one symbol.')
];

// Validation rules for login
const loginValidation = [
  body('email')
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .isLength({ max: 254 }),
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
];

router.post('/register', authLimiter, registerValidation, handleValidationErrors, blockDisposableEmail, register);
router.post('/login', authLimiter, loginValidation, handleValidationErrors, login);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.get('/me', protect, getMe);

module.exports = router;
