const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  licenceNumber: {
    type: String,
    trim: true,
    uppercase: true,
    default: ""
  },
  address: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ["Active", "Inactive", "Pending"],
    default: "Pending"
  }
}, { timestamps: true });

module.exports = mongoose.model("Driver", driverSchema);