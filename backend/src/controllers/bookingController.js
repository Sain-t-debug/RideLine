/**
 * Booking Controller
 * Customer journey reservations, capacity checking, administrative confirmation,
 * cancellation, and offline payment recording.
 */

const Booking = require('../models/Booking');
const Journey = require('../models/Journey');
const User = require('../models/User');
const { generateBookingReference } = require('../utils/referenceGenerator');
const { logAuditAction } = require('../utils/auditLogger');

// POST /api/bookings - Customer reservation
const createBooking = async (req, res, next) => {
  try {
    const { journey: journeyId, seats, cargoDescription, paymentMethod } = req.body;

    const journey = await Journey.findById(journeyId).populate('vehicle');
    if (!journey) {
      return res.status(404).json({
        success: false,
        message: 'Journey not found. This trip may have been removed or rescheduled.'
      });
    }

    // 1. Prevent booking ongoing journeys
    if (journey.status === 'in_transit') {
      return res.status(400).json({
        success: false,
        message: 'Cannot book this journey: This trip is currently ongoing (in transit) and is no longer accepting new bookings.'
      });
    }

    // 2. Prevent booking completed journeys
    if (journey.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot book this journey: This trip has already reached its destination and is completed.'
      });
    }

    // 3. Prevent booking cancelled journeys
    if (journey.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot book this journey: This trip has been cancelled and is unavailable.'
      });
    }

    // 4. Prevent booking journeys whose departure time has already passed
    if (journey.departureTime && new Date(journey.departureTime) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book this journey: The scheduled departure time has already passed.'
      });
    }

    // 5. Ensure vehicle is assigned
    if (!journey.vehicle) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book this journey: No vehicle has been assigned to this trip yet.'
      });
    }

    // 6. Prevent duplicate active bookings by the same customer on the same journey
    const existingUserBooking = await Booking.findOne({
      journey: journey._id,
      customer: req.user._id,
      status: { $in: ['requested', 'confirmed'] }
    });

    if (existingUserBooking) {
      return res.status(400).json({
        success: false,
        message: `You already have an active reservation (Ref: ${existingUserBooking.reference}) for this trip. Check My Bookings to manage it.`
      });
    }

    const isTruck = journey.vehicle?.type === 'truck';

    // Validation according to vehicle type
    if (isTruck) {
      if (!cargoDescription || !cargoDescription.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a cargo description for truck transport (e.g. items, estimated weight).'
        });
      }
    } else {
      const requestedSeats = Number(seats);
      if (!requestedSeats || requestedSeats < 1 || !Number.isInteger(requestedSeats)) {
        return res.status(400).json({
          success: false,
          message: 'Please specify a valid number of seats (at least 1).'
        });
      }

      if (requestedSeats > 10) {
        return res.status(400).json({
          success: false,
          message: 'Booking rejected: Maximum 10 seats allowed per booking.'
        });
      }

      // Compute currently active seats booked
      const activeBookings = await Booking.find({
        journey: journey._id,
        status: { $in: ['requested', 'confirmed'] }
      });

      const totalBookedSeats = activeBookings.reduce((sum, b) => sum + (b.seats || 0), 0);
      const capacity = journey.vehicle ? journey.vehicle.capacity : 0;
      const seatsLeft = Math.max(0, capacity - totalBookedSeats);

      if (seatsLeft <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Booking rejected: This trip is completely sold out (0 seats remaining).'
        });
      }

      if (requestedSeats > seatsLeft) {
        return res.status(400).json({
          success: false,
          message: `Booking rejected: You requested ${requestedSeats} seat(s), but only ${seatsLeft} seat(s) remain available.`
        });
      }
    }

    // Generate random RL-XXXXXX booking reference code
    let reference = generateBookingReference();
    let collision = await Booking.findOne({ reference });
    while (collision) {
      reference = generateBookingReference();
      collision = await Booking.findOne({ reference });
    }

    const booking = await Booking.create({
      customer: req.user._id,
      journey: journey._id,
      seats: isTruck ? null : Number(seats),
      cargoDescription: isTruck ? cargoDescription.trim() : null,
      paymentMethod: paymentMethod === 'cash' ? 'cash' : 'pay_on_boarding',
      paymentStatus: 'pending',
      status: 'requested',
      reference
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('journey')
      .populate('customer', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Booking requested successfully.',
      data: populatedBooking
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings/mine - Customer own bookings with status filtering
const getMyBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { customer: req.user._id };

    if (status === 'active') {
      filter.status = { $in: ['requested', 'confirmed'] };
    } else if (status === 'completed') {
      filter.status = 'completed';
    } else if (status === 'cancelled') {
      filter.status = 'cancelled';
    } else if (status && status !== 'all') {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate({
        path: 'journey',
        populate: [
          { path: 'vehicle', select: 'type plateNumber capacity' },
          { path: 'driver', select: 'name phone' }
        ]
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings - Admin list all bookings with search, status, and payment filters
const getAllBookings = async (req, res, next) => {
  try {
    const { status, paymentStatus, search } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (paymentStatus && paymentStatus !== 'all') {
      filter.paymentStatus = paymentStatus;
    }

    if (search && search.trim()) {
      const term = search.trim();
      const matchingUsers = await User.find({
        $or: [
          { name: { $regex: term, $options: 'i' } },
          { email: { $regex: term, $options: 'i' } },
          { phone: { $regex: term, $options: 'i' } }
        ]
      }).select('_id');

      filter.$or = [
        { reference: { $regex: term, $options: 'i' } },
        { customer: { $in: matchingUsers.map((u) => u._id) } }
      ];
    }

    const bookings = await Booking.find(filter)
      .populate('customer', 'name email phone')
      .populate({
        path: 'journey',
        populate: [
          { path: 'vehicle', select: 'type plateNumber capacity' },
          { path: 'driver', select: 'name phone' }
        ]
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/bookings/:id/confirm - Admin confirm booking
const confirmBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('journey');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Cannot confirm a cancelled booking.' });
    }

    booking.status = 'confirmed';
    await booking.save();

    await logAuditAction({
      userId: req.user._id,
      action: 'confirm_booking',
      targetId: booking._id
    });

    res.json({
      success: true,
      message: 'Booking confirmed successfully.',
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/bookings/:id/cancel - Owner or Admin
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const isOwner = booking.customer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this booking.'
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({
      success: true,
      message: 'Booking cancelled successfully.',
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/bookings/:id/paid - Admin or assigned driver
const markBookingPaid = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('journey');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const isAdmin = req.user.role === 'admin';
    const isAssignedDriver =
      req.user.role === 'driver' &&
      booking.journey &&
      booking.journey.driver &&
      booking.journey.driver.toString() === req.user._id.toString();

    if (!isAdmin && !isAssignedDriver) {
      return res.status(403).json({
        success: false,
        message: 'Only an admin or the journey assigned driver can mark this booking as paid.'
      });
    }

    booking.paymentStatus = 'paid';
    await booking.save();

    await logAuditAction({
      userId: req.user._id,
      action: 'mark_paid',
      targetId: booking._id
    });

    res.json({
      success: true,
      message: 'Booking marked as paid successfully.',
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  confirmBooking,
  cancelBooking,
  markBookingPaid
};
