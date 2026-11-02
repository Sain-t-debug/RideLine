/**
 * User Controller
 * Handles administrative driver creation and retrieval.
 */

const User = require('../models/User');

// GET /api/users/drivers - Admin only
const getDrivers = async (req, res, next) => {
  try {
    const drivers = await User.find({ role: 'driver' }).select('-password').sort({ createdAt: -1 });
    res.json({
      success: true,
      count: drivers.length,
      data: drivers
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/users/drivers - Admin only creates driver account
const createDriver = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email address already exists.'
      });
    }

    const driver = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      password,
      role: 'driver'
    });

    res.status(201).json({
      success: true,
      message: 'Driver account created successfully.',
      driver: {
        _id: driver._id,
        name: driver.name,
        email: driver.email,
        phone: driver.phone,
        role: driver.role
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDrivers,
  createDriver
};
