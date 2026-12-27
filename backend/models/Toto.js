const mongoose = require("mongoose");

const totoSchema = new mongoose.Schema({
  totoNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  ownerName: {
    type: String,
    required: true,
    trim: true
  },
  driverName: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  vehicleModel: {
    type: String,
    default: ""
  },
  route: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Route",
    default: null
  },
  registrationDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected", "Suspended"],
    default: "Pending"
  }
}, { timestamps: true });

module.exports = mongoose.model("Toto", totoSchema);