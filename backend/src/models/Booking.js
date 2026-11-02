/**
 * Booking Model
 * Customer booking for passengers (seats) or freight (cargoDescription).
 */

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer is required']
    },
    journey: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journey',
      required: [true, 'Journey is required']
    },
    seats: {
      type: Number,
      min: [1, 'Seats must be at least 1'],
      default: null
    },
    cargoDescription: {
      type: String,
      trim: true,
      maxlength: [500, 'Cargo description cannot exceed 500 characters'],
      default: null
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'pay_on_boarding'],
      default: 'pay_on_boarding'
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid'],
      default: 'pending'
    },
    status: {
      type: String,
      enum: ['requested', 'confirmed', 'cancelled', 'completed', 'no_show'],
      default: 'requested'
    },
    reference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    }
  },
  {
    timestamps: true
  }
);

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
