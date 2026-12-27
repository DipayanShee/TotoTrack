const mongoose = require("mongoose");
const Application = require("../models/Application");
const Toto = require("../models/Toto");
const Route = require("../models/Route");

// APPLICATION TYPES
const APPLICATION_TYPES = [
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
];

// APPLICATION STATUSES
const APPLICATION_STATUSES = [
  "Pending",
  "Under Review",
  "Approved",
  "Rejected",
];

// GENERATE APPLICATION NUMBER
const generateApplicationNumber = () => {
  const year = new Date().getFullYear();
  const randomNumber = Math.floor(100000 + Math.random() * 900000);

  return `APP-${year}-${randomNumber}`;
};

// VALIDATE MONGODB ID
const isValidId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// POPULATE APPLICATION DETAILS
const populateApplication = (query) => {
  return query
    .populate("toto", "totoNumber ownerName")
    .populate("requestedRoute", "routeCode name")
    .populate("reviewedBy", "name email")
    .populate("reviewHistory.reviewedBy", "name email");
};

// GET ALL APPLICATIONS
const getApplications = async (req, res, next) => {
  try {
    const { status, applicationType } = req.query;

    const filter = {};

    if (status) {
      if (!APPLICATION_STATUSES.includes(status)) {
        return res.status(400).json({
          message: "Invalid application status.",
        });
      }

      filter.status = status;
    }

    if (applicationType) {
      filter.applicationType = applicationType;
    }

    const applications = await populateApplication(
      Application.find(filter).sort({ submittedAt: -1 })
    );

    res.json(applications);
  } catch (error) {
    next(error);
  }
};

// CREATE APPLICATION
const createApplication = async (req, res, next) => {
  try {
    const {
      applicantName,
      phone,
      applicationType,
      toto,
      requestedRoute,
      reviewNotes,
    } = req.body;

    // REQUIRED FIELDS
    if (!applicantName || !phone || !applicationType) {
      return res.status(400).json({
        message: "Applicant name, phone and application type are required.",
      });
    }

    // VALIDATE APPLICATION TYPE
    if (!APPLICATION_TYPES.includes(applicationType)) {
      return res.status(400).json({
        message: "Invalid application type.",
      });
    }

    // VALIDATE TOTO
    if (toto) {
      if (!isValidId(toto)) {
        return res.status(400).json({
          message: "Invalid Toto reference.",
        });
      }

      const existingToto = await Toto.findById(toto);

      if (!existingToto) {
        return res.status(404).json({
          message: "Selected Toto was not found.",
        });
      }
    }

    // VALIDATE ROUTE
    if (requestedRoute) {
      if (!isValidId(requestedRoute)) {
        return res.status(400).json({
          message: "Invalid route reference.",
        });
      }

      const existingRoute = await Route.findById(requestedRoute);

      if (!existingRoute) {
        return res.status(404).json({
          message: "Selected route was not found.",
        });
      }
    }

    // GENERATE UNIQUE APPLICATION NUMBER
    let application;
    let attempts = 0;

    while (!application && attempts < 5) {
      attempts++;

      const applicationNumber = generateApplicationNumber();

      try {
        application = await Application.create({
          applicationNumber,
          applicantName,
          phone,
          applicationType,
          toto: toto || null,
          requestedRoute: requestedRoute || null,
          status: "Pending",
          submittedAt: new Date(),
          reviewNotes: reviewNotes || "",
        });
      } catch (error) {
        if (error.code !== 11000) {
          throw error;
        }
      }
    }

    if (!application) {
      return res.status(500).json({
        message: "Could not generate a unique application number. Please try again.",
      });
    }

    const populatedApplication = await populateApplication(
      Application.findById(application._id)
    );

    res.status(201).json({
      message: "Application submitted successfully.",
      application: populatedApplication,
    });
  } catch (error) {
    next(error);
  }
};

// REVIEW APPLICATION
const reviewApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, reviewNotes } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid application ID.",
      });
    }

    if (!APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({
        message: "Invalid application status.",
      });
    }

    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    const isAdmin = req.user?.role === "admin";

    // APPROVED / REJECTED APPLICATIONS ARE FINAL.
    // Only Admin can reopen them.
    if (
      ["Approved", "Rejected"].includes(application.status) &&
      status !== application.status &&
      !(isAdmin && status === "Pending")
    ) {
      return res.status(400).json({
        message:
          "This application has already been finalized. Only an admin can reopen it.",
      });
    }

    // REJECTION REASON REQUIRED
    if (status === "Rejected" && !reviewNotes?.trim()) {
      return res.status(400).json({
        message: "Please provide a reason for rejecting this application.",
      });
    }

    const reviewerId = req.user?._id || req.user?.id || null;

    application.status = status;
    application.reviewNotes = reviewNotes?.trim() || "";

    if (status === "Pending") {
      application.reviewedAt = null;
      application.reviewedBy = null;
    } else {
      application.reviewedAt = new Date();
      application.reviewedBy = reviewerId;
    }

    // SAVE REVIEW HISTORY
    application.reviewHistory.push({
      status,
      notes: reviewNotes?.trim() || "",
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
    });

    await application.save();

    const populatedApplication = await populateApplication(
      Application.findById(application._id)
    );

    res.json({
      message: `Application ${status.toLowerCase()} successfully.`,
      application: populatedApplication,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE APPLICATION - ADMIN ONLY
const deleteApplication = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid application ID.",
      });
    }

    const application = await Application.findByIdAndDelete(id);

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    res.json({
      message: "Application deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  createApplication,
  reviewApplication,
  deleteApplication,
};