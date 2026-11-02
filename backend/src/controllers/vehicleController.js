/**
 * Vehicle Controller
 * Handles administrative CRUD operations for fleet vehicles.
 */

const Vehicle = require('../models/Vehicle');
const Journey = require('../models/Journey');

// GET /api/vehicles - Admin list
const getVehicles = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      count: vehicles.length,
      data: vehicles
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/vehicles/:id - Admin single vehicle
const getVehicleById = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found.' });
    }
    res.json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
};

// POST /api/vehicles - Admin create vehicle
const createVehicle = async (req, res, next) => {
  try {
    const { type, plateNumber, capacity } = req.body;

    const existing = await Vehicle.findOne({ plateNumber: plateNumber.trim().toUpperCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A vehicle with this plate number already exists.' });
    }

    const vehicle = await Vehicle.create({
      type,
      plateNumber: plateNumber.trim().toUpperCase(),
      capacity: Number(capacity)
    });

    res.status(201).json({
      success: true,
      message: 'Vehicle added successfully.',
      data: vehicle
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/vehicles/:id - Admin update vehicle
const updateVehicle = async (req, res, next) => {
  try {
    const { type, plateNumber, capacity } = req.body;

    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found.' });
    }

    if (plateNumber && plateNumber.trim().toUpperCase() !== vehicle.plateNumber) {
      const existing = await Vehicle.findOne({ plateNumber: plateNumber.trim().toUpperCase() });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Plate number is already taken by another vehicle.' });
      }
      vehicle.plateNumber = plateNumber.trim().toUpperCase();
    }

    if (type) vehicle.type = type;
    if (capacity !== undefined) vehicle.capacity = Number(capacity);

    await vehicle.save();

    res.json({
      success: true,
      message: 'Vehicle updated successfully.',
      data: vehicle
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/vehicles/:id - Admin delete vehicle
const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found.' });
    }

    // Check if any journey is using this vehicle
    const attachedJourney = await Journey.findOne({ vehicle: vehicle._id, status: { $in: ['scheduled', 'accepted', 'in_transit'] } });
    if (attachedJourney) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete vehicle because it is currently assigned to an active or scheduled journey.'
      });
    }

    await Vehicle.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Vehicle deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle
};
