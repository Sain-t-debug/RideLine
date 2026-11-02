/**
 * Tracking Controller
 * Real-time location recording and retrieval.
 * Enforces strict authorization and status validation.
 */

const Location = require('../models/Location');
const Journey = require('../models/Journey');
const Booking = require('../models/Booking');

// POST /api/tracking/:journeyId - Assigned driver posting GPS coordinates
const postLocation = async (req, res, next) => {
  try {
    const { journeyId } = req.params;
    const { lat, lng } = req.body;

    const journey = await Journey.findById(journeyId);
    if (!journey) {
      return res.status(404).json({ success: false, message: 'Journey not found.' });
    }

    // Ownership check: only assigned driver can post
    if (!journey.driver || journey.driver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the assigned driver can submit location updates for this journey.'
      });
    }

    // Status check: only while journey is in_transit
    if (journey.status !== 'in_transit') {
      return res.status(400).json({
        success: false,
        message: `Tracking updates are only accepted while in transit. Journey is currently '${journey.status}'.`
      });
    }

    const location = await Location.create({
      journey: journey._id,
      lat: Number(lat),
      lng: Number(lng)
    });

    res.status(201).json({
      success: true,
      data: location
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tracking/:journeyId/latest - Customer with confirmed booking or Admin or Driver
const getLatestLocation = async (req, res, next) => {
  try {
    const { journeyId } = req.params;

    const journey = await Journey.findById(journeyId);
    if (!journey) {
      return res.status(404).json({ success: false, message: 'Journey not found.' });
    }

    const isAdmin = req.user.role === 'admin';
    const isAssignedDriver =
      req.user.role === 'driver' &&
      journey.driver &&
      journey.driver.toString() === req.user._id.toString();

    let isAuthorizedCustomer = false;
    if (req.user.role === 'customer') {
      const confirmedBooking = await Booking.findOne({
        journey: journey._id,
        customer: req.user._id,
        status: { $in: ['confirmed', 'completed'] }
      });
      if (confirmedBooking) {
        isAuthorizedCustomer = true;
      }
    }

    if (!isAdmin && !isAssignedDriver && !isAuthorizedCustomer) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You must have a confirmed booking or staff authorization to view live tracking.'
      });
    }

    // Find the latest location update for this journey
    const latestLocation = await Location.findOne({ journey: journey._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      journeyStatus: journey.status,
      data: latestLocation || null,
      originCoords: journey.originCoords,
      destinationCoords: journey.destinationCoords,
      stops: journey.stops
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  postLocation,
  getLatestLocation
};
