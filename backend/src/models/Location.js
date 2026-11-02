/**
 * Location Model
 * Stores breadcrumb location updates for journeys during transit.
 */

const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    journey: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journey',
      required: [true, 'Journey reference is required'],
      index: true
    },
    lat: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: -90,
      max: 90
    },
    lng: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: -180,
      max: 180
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: false
  }
);

const Location = mongoose.model('Location', locationSchema);

module.exports = Location;
