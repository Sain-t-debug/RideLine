/**
 * Booking Controller
 * Customer journey reservations, capacity checking, administrative confirmation,
 * cancellation, and offline payment recording.
 */

const Booking = require('../models/Booking');
const Journey = require('../models/Journey');
const { generateBookingReference } = require('../utils/referenceGenerator');
const { logAuditAction } = require('../utils/auditLogger');

// POST /api/bookings - Customer reservation
const createBooking = async (req, res, next) => {
  try {
    const { journey: journeyId, seats, cargoDescription, paymentMethod } = req.body;

    const journey = await Journey.findById(journeyId).populate('vehicle');
    if (!journey) {
      return res.status(404).json({ success: false, message: 'Journey not found.' });
    }

    if (journey.status === 'completed' || journey.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot book a journey that has completed or been cancelled.'
      });
    }

    const isTruck = journey.vehicle?.type === 'truck';

    // Validation according to vehicle type
    if (isTruck) {
      if (!cargoDescription || !cargoDescription.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a cargo description for truck transport.'
        });
      }
    } else {
      const requestedSeats = Number(seats);
      if (!requestedSeats || requestedSeats < 1) {
        return res.status(400).json({
          success: false,
          message: 'Please specify at least 1 seat to book.'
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

      if (requestedSeats > seatsLeft) {
        return res.status(400).json({
          success: false,
          message: `Booking rejected: ${requestedSeats} seats requested, but only ${seatsLeft} seats left.`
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

// GET /api/bookings/mine - Customer own bookings
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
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

// GET /api/bookings - Admin list all bookings
const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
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
