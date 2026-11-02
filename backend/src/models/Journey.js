/**
 * Journey Model
 * Represents scheduled transport trips for buses or trucks.
 */

const mongoose = require('mongoose');

const journeySchema = new mongoose.Schema(
  {
    origin: {
      type: String,
      required: [true, 'Origin is required'],
      trim: true,
      maxlength: [120, 'Origin cannot exceed 120 characters']
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
      maxlength: [120, 'Destination cannot exceed 120 characters']
    },
    stops: {
      type: [String],
      default: []
    },
    originCoords: {
      lat: {
        type: Number,
        required: [true, 'Origin latitude is required'],
        min: -90,
        max: 90
      },
      lng: {
        type: Number,
        required: [true, 'Origin longitude is required'],
        min: -180,
        max: 180
      }
    },
    destinationCoords: {
      lat: {
        type: Number,
        required: [true, 'Destination latitude is required'],
        min: -90,
        max: 90
      },
      lng: {
        type: Number,
        required: [true, 'Destination longitude is required'],
        min: -180,
        max: 180
      }
    },
    departureTime: {
      type: Date,
      required: [true, 'Departure time is required']
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be a positive number']
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle reference is required']
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    status: {
      type: String,
      enum: ['scheduled', 'accepted', 'in_transit', 'completed', 'cancelled'],
      default: 'scheduled'
    }
  },
  {
    timestamps: true
  }
);

const Journey = mongoose.model('Journey', journeySchema);

module.exports = Journey;
