/**
 * Vehicle Model
 * Vehicles used in journeys (bus or truck).
 */

const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['bus', 'truck'],
      required: [true, 'Vehicle type is required']
    },
    plateNumber: {
      type: String,
      required: [true, 'Plate number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [20, 'Plate number cannot exceed 20 characters']
    },
    capacity: {
      type: Number,
      required: [true, 'Vehicle capacity is required'],
      min: [1, 'Capacity must be at least 1']
    }
  },
  {
    timestamps: true
  }
);

const Vehicle = mongoose.model('Vehicle', vehicleSchema);

module.exports = Vehicle;
