/**
 * Admin Controller
 * High-level dashboard counters and live fleet tracking for the admin console.
 */

const Booking = require('../models/Booking');
const Journey = require('../models/Journey');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Location = require('../models/Location');
const AuditLog = require('../models/AuditLog');

// GET /api/admin/stats - Dashboard counters
const getAdminStats = async (req, res, next) => {
  try {
    const [pendingBookings, activeTrips, totalDrivers, totalVehicles, recentLogs] = await Promise.all([
      Booking.countDocuments({ status: 'requested' }),
      Journey.countDocuments({ status: 'in_transit' }),
      User.countDocuments({ role: 'driver' }),
      Vehicle.countDocuments(),
      AuditLog.find().sort({ createdAt: -1 }).limit(10).populate('user', 'name email role')
    ]);

    res.json({
      success: true,
      data: {
        pendingBookings,
        activeTrips,
        totalDrivers,
        totalVehicles,
        recentLogs
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/live-fleet - Returns all in-transit journeys with their latest coordinates
const getLiveFleet = async (req, res, next) => {
  try {
    const activeJourneys = await Journey.find({ status: 'in_transit' })
      .populate('vehicle', 'type plateNumber capacity')
      .populate('driver', 'name phone')
      .sort({ updatedAt: -1 });

    const journeysWithLatestLocation = await Promise.all(
      activeJourneys.map(async (j) => {
        const jObj = j.toObject();
        const latestLoc = await Location.findOne({ journey: j._id }).sort({ createdAt: -1 });
        jObj.currentLocation = latestLoc ? { lat: latestLoc.lat, lng: latestLoc.lng, updatedAt: latestLoc.createdAt } : j.originCoords;
        return jObj;
      })
    );

    res.json({
      success: true,
      count: journeysWithLatestLocation.length,
      data: journeysWithLatestLocation
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminStats,
  getLiveFleet
};
