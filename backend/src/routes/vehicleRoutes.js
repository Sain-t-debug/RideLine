/**
 * Vehicle Routes
 * Express routes for administrative vehicle management.
 */

const express = require('express');
const { body, param } = require('express-validator');
const {
  getVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle
} = require('../controllers/vehicleController');
const { protect, authorizeRoles } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validator');

const router = express.Router();

const vehicleValidation = [
  body('type')
    .isIn(['bus', 'truck'])
    .withMessage('Vehicle type must be either "bus" or "truck".'),
  body('plateNumber')
    .trim()
    .notEmpty()
    .withMessage('Plate number is required.')
    .isLength({ max: 20 }),
  body('capacity')
    .isInt({ min: 1 })
    .withMessage('Capacity must be a positive integer.')
];

router.use(protect);
router.use(authorizeRoles('admin'));

router.get('/', getVehicles);
router.get('/:id', param('id').isMongoId().withMessage('Invalid vehicle ID'), handleValidationErrors, getVehicleById);
router.post('/', vehicleValidation, handleValidationErrors, createVehicle);
router.put('/:id', param('id').isMongoId().withMessage('Invalid vehicle ID'), vehicleValidation, handleValidationErrors, updateVehicle);
router.delete('/:id', param('id').isMongoId().withMessage('Invalid vehicle ID'), handleValidationErrors, deleteVehicle);

module.exports = router;
