const mongoose = require("mongoose");

const permitSchema = new mongoose.Schema({
  permitNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  toto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Toto",
    required: true
  },
  route: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Route",
    default: null
  },
  issueDate: {
    type: Date,
    required: true
  },
  expiryDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ["Active", "Expired", "Revoked"],
    default: "Active"
  }
}, { timestamps: true });

module.exports = mongoose.model("Permit", permitSchema);