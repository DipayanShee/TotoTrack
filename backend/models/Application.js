const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    applicationNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    applicantName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    applicationType: {
      type: String,
      enum: [
        "New Toto Registration",
        "Permit Renewal",
        "Ownership Transfer",
        "Driver Change",
        "Route Change",
        "Duplicate Permit",
        "Vehicle Details Correction",
        "Toto Registration",
        "Route Permit",
        "Renewal",
      ],
      required: true,
    },

    toto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Toto",
      default: null,
    },

    requestedRoute: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Route",
      default: null,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Under Review",
        "Approved",
        "Rejected",
      ],
      default: "Pending",
    },

    submittedAt: {
      type: Date,
      default: Date.now,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewNotes: {
      type: String,
      default: "",
      trim: true,
    },

    reviewHistory: [
      {
        status: {
          type: String,
          enum: [
            "Pending",
            "Under Review",
            "Approved",
            "Rejected",
          ],
        },

        notes: {
          type: String,
          default: "",
        },

        reviewedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null,
        },

        reviewedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Application", applicationSchema);