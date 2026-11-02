/**
 * Driver Controller
 * Handles driver operations: viewing assigned jobs and progressing trip status
 * (accept, start, arrive/complete).
 */

const Journey = require('../models/Journey');
const Booking = require('../models/Booking');

// GET /api/driver/journeys - Driver views assigned journeys with status query filter
const getDriverJourneys = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { driver: req.user._id };

    if (status === 'active') {
      filter.status = { $in: ['scheduled', 'accepted', 'in_transit'] };
    } else if (status === 'completed') {
      filter.status = 'completed';
    } else if (status && status !== 'all') {
      filter.status = status;
    }

    const journeys = await Journey.find(filter)
      .populate('vehicle', 'type plateNumber capacity')
      .sort({ departureTime: 1 });

    const journeysWithCounts = await Promise.all(
      journeys.map(async (j) => {
        const jObj = j.toObject();
        const bookings = await Booking.find({ journey: j._id, status: { $in: ['requested', 'confirmed'] } });
        jObj.activeBookingsCount = bookings.length;
        jObj.totalSeatsBooked = bookings.reduce((sum, b) => sum + (b.seats || 0), 0);
        return jObj;
      })
    );

    res.json({
      success: true,
      count: journeysWithCounts.length,
      data: journeysWithCounts
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/driver/journeys/:id/status - Update journey status (accept, start, arrive)
const updateDriverJourneyStatus = async (req, res, next) => {
  try {
    const { action } = req.body; // 'accept' | 'start' | 'arrive'

    const journey = await Journey.findById(req.params.id);
    if (!journey) {
      return res.status(404).json({ success: false, message: 'Journey not found.' });
    }

    // Ownership check: must be assigned driver
    if (!journey.driver || journey.driver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not the assigned driver for this journey.'
      });
    }

    if (action === 'accept') {
      if (journey.status !== 'scheduled') {
        return res.status(400).json({
          success: false,
          message: `Cannot accept journey with status '${journey.status}'.`
        });
      }
      journey.status = 'accepted';
    } else if (action === 'start') {
      if (journey.status !== 'accepted' && journey.status !== 'scheduled') {
        return res.status(400).json({
          success: false,
          message: `Cannot start trip with status '${journey.status}'.`
        });
      }
      journey.status = 'in_transit';
    } else if (action === 'arrive') {
      if (journey.status !== 'in_transit') {
        return res.status(400).json({
          success: false,
          message: `Cannot mark arrival for trip that is not in_transit (currently '${journey.status}').`
        });
      }
      journey.status = 'completed';
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Allowed actions: accept, start, arrive.'
      });
    }

    await journey.save();

    res.json({
      success: true,
      message: `Journey status updated to '${journey.status}'.`,
      data: journey
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDriverJourneys,
  updateDriverJourneyStatus
};
