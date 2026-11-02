/**
 * Journey Controller
 * Public search for transport journeys, detailed view with remaining seats calculation,
 * and administrative journey management including driver assignment.
 */

const Journey = require('../models/Journey');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const { logAuditAction } = require('../utils/auditLogger');

/**
 * Helper to compute booked seats for a journey
 */
const getBookedSeatsForJourney = async (journeyId) => {
  const activeBookings = await Booking.find({
    journey: journeyId,
    status: { $in: ['requested', 'confirmed'] }
  });

  return activeBookings.reduce((sum, b) => sum + (b.seats || 0), 0);
};

// GET /api/journeys - Public search and admin query
const getJourneys = async (req, res, next) => {
  try {
    const { origin, destination, date, status } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    } else {
      filter.status = { $ne: 'cancelled' };
    }

    if (origin && typeof origin === 'string' && origin.trim()) {
      filter.origin = { $regex: new RegExp(origin.trim(), 'i') };
    }

    if (destination && typeof destination === 'string' && destination.trim()) {
      filter.destination = { $regex: new RegExp(destination.trim(), 'i') };
    }

    if (date && typeof date === 'string' && date.trim()) {
      const searchDate = new Date(date);
      if (!isNaN(searchDate.getTime())) {
        const startOfDay = new Date(searchDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(searchDate);
        endOfDay.setHours(23, 59, 59, 999);
        filter.departureTime = { $gte: startOfDay, $lte: endOfDay };
      }
    }

    const journeys = await Journey.find(filter)
      .populate('vehicle', 'type plateNumber capacity')
      .populate('driver', 'name phone')
      .sort({ departureTime: 1 });

    // Calculate seats left for each journey
    const journeysWithSeats = await Promise.all(
      journeys.map(async (j) => {
        const journeyObj = j.toObject();
        const booked = await getBookedSeatsForJourney(j._id);
        const capacity = j.vehicle ? j.vehicle.capacity : 0;
        journeyObj.bookedSeats = booked;
        journeyObj.seatsLeft = Math.max(0, capacity - booked);
        return journeyObj;
      })
    );

    res.json({
      success: true,
      count: journeysWithSeats.length,
      data: journeysWithSeats
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/journeys/:id - Single journey details
const getJourneyById = async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id)
      .populate('vehicle', 'type plateNumber capacity')
      .populate('driver', 'name phone email');

    if (!journey) {
      return res.status(404).json({ success: false, message: 'Journey not found.' });
    }

    const journeyObj = journey.toObject();
    const booked = await getBookedSeatsForJourney(journey._id);
    const capacity = journey.vehicle ? journey.vehicle.capacity : 0;
    journeyObj.bookedSeats = booked;
    journeyObj.seatsLeft = Math.max(0, capacity - booked);

    res.json({ success: true, data: journeyObj });
  } catch (error) {
    next(error);
  }
};

// POST /api/journeys - Admin create journey
const createJourney = async (req, res, next) => {
  try {
    const {
      origin,
      destination,
      stops,
      originCoords,
      destinationCoords,
      departureTime,
      price,
      vehicle,
      driver
    } = req.body;

    const vehicleDoc = await Vehicle.findById(vehicle);
    if (!vehicleDoc) {
      return res.status(400).json({ success: false, message: 'Specified vehicle does not exist.' });
    }

    if (driver) {
      const driverDoc = await User.findOne({ _id: driver, role: 'driver' });
      if (!driverDoc) {
        return res.status(400).json({ success: false, message: 'Specified driver does not exist.' });
      }
    }

    const journey = await Journey.create({
      origin: origin.trim(),
      destination: destination.trim(),
      stops: Array.isArray(stops) ? stops.map((s) => String(s).trim()).filter(Boolean) : [],
      originCoords: {
        lat: Number(originCoords.lat),
        lng: Number(originCoords.lng)
      },
      destinationCoords: {
        lat: Number(destinationCoords.lat),
        lng: Number(destinationCoords.lng)
      },
      departureTime: new Date(departureTime),
      price: Number(price),
      vehicle,
      driver: driver || null,
      status: 'scheduled'
    });

    res.status(201).json({
      success: true,
      message: 'Journey created successfully.',
      data: journey
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/journeys/:id - Admin update journey
const updateJourney = async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id);
    if (!journey) {
      return res.status(404).json({ success: false, message: 'Journey not found.' });
    }

    const {
      origin,
      destination,
      stops,
      originCoords,
      destinationCoords,
      departureTime,
      price,
      vehicle,
      driver,
      status
    } = req.body;

    if (origin) journey.origin = origin.trim();
    if (destination) journey.destination = destination.trim();
    if (Array.isArray(stops)) {
      journey.stops = stops.map((s) => String(s).trim()).filter(Boolean);
    }
    if (originCoords && originCoords.lat !== undefined && originCoords.lng !== undefined) {
      journey.originCoords = { lat: Number(originCoords.lat), lng: Number(originCoords.lng) };
    }
    if (destinationCoords && destinationCoords.lat !== undefined && destinationCoords.lng !== undefined) {
      journey.destinationCoords = { lat: Number(destinationCoords.lat), lng: Number(destinationCoords.lng) };
    }
    if (departureTime) journey.departureTime = new Date(departureTime);
    if (price !== undefined) journey.price = Number(price);
    if (vehicle) {
      const v = await Vehicle.findById(vehicle);
      if (!v) return res.status(400).json({ success: false, message: 'Vehicle not found.' });
      journey.vehicle = vehicle;
    }
    if (driver !== undefined) {
      if (driver) {
        const d = await User.findOne({ _id: driver, role: 'driver' });
        if (!d) return res.status(400).json({ success: false, message: 'Driver not found.' });
      }
      journey.driver = driver || null;
    }
    if (status) {
      journey.status = status;
    }

    await journey.save();

    res.json({
      success: true,
      message: 'Journey updated successfully.',
      data: journey
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/journeys/:id - Admin delete journey
const deleteJourney = async (req, res, next) => {
  try {
    const journey = await Journey.findById(req.params.id);
    if (!journey) {
      return res.status(404).json({ success: false, message: 'Journey not found.' });
    }

    // Check if bookings exist
    const activeBooking = await Booking.findOne({
      journey: journey._id,
      status: { $in: ['requested', 'confirmed'] }
    });

    if (activeBooking) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete journey with active or confirmed bookings. Cancel the journey instead.'
      });
    }

    await Journey.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Journey deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/journeys/:id/assign-driver - Admin assign driver
const assignDriver = async (req, res, next) => {
  try {
    const { driverId } = req.body;

    const journey = await Journey.findById(req.params.id);
    if (!journey) {
      return res.status(404).json({ success: false, message: 'Journey not found.' });
    }

    const driver = await User.findOne({ _id: driverId, role: 'driver' });
    if (!driver) {
      return res.status(400).json({ success: false, message: 'Valid driver ID is required.' });
    }

    journey.driver = driver._id;
    await journey.save();

    // Log admin audit action
    await logAuditAction({
      userId: req.user._id,
      action: 'assign_driver',
      targetId: journey._id
    });

    res.json({
      success: true,
      message: `Driver ${driver.name} assigned to journey successfully.`,
      data: journey
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJourneys,
  getJourneyById,
  createJourney,
  updateJourney,
  deleteJourney,
  assignDriver
};
