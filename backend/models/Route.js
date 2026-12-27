const mongoose = require("mongoose");

const routeSchema = new mongoose.Schema({
  routeCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  startPoint: {
    type: String,
    required: true,
    trim: true
  },
  destination: {
    type: String,
    required: true,
    trim: true
  },
  stops: [{
    type: String,
    trim: true
  }],
  distanceKm: {
    type: Number,
    min: 0,
    default: 0
  },
  maxTotos: {
    type: Number,
    min: 1,
    default: 10
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model("Route", routeSchema);