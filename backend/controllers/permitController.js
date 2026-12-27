const mongoose = require("mongoose");
const Permit = require("../models/Permit");
const Toto = require("../models/Toto");
const Route = require("../models/Route");

// GET THE START OF TODAY (UTC)
const getStartOfToday = () => {
  const today = new Date();

  return new Date(
    Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate()
    )
  );
};

// CHECK WHETHER EXPIRY DATE HAS PASSED
const isPermitExpired = (expiryDate) => {
  return new Date(expiryDate) < getStartOfToday();
};

// POPULATE PERMIT REFERENCES
const populatePermit = (query) => {
  return query
    .populate("toto", "totoNumber ownerName")
    .populate("route", "routeCode name");
};

// GET ALL PERMITS + AUTOMATIC EXPIRY CHECK
const getPermits = async (req, res, next) => {
  try {
    const today = getStartOfToday();

    // Mark expired permits automatically.
    // Revoked permits are never changed.
    await Permit.updateMany(
      {
        status: { $ne: "Revoked" },
        expiryDate: { $lt: today },
        status: { $ne: "Expired" },
      },
      {
        $set: { status: "Expired" },
      }
    );

    // Keep non-revoked permits Active if their expiry
    // date is today or in the future.
    await Permit.updateMany(
      {
        status: { $ne: "Revoked" },
        expiryDate: { $gte: today },
        status: { $ne: "Active" },
      },
      {
        $set: { status: "Active" },
      }
    );

    const permits = await populatePermit(
      Permit.find().sort({ expiryDate: 1 })
    );

    res.json(permits);
  } catch (error) {
    next(error);
  }
};

// CREATE PERMIT
const createPermit = async (req, res, next) => {
  try {
    const {
      permitNumber,
      toto,
      route,
      issueDate,
      expiryDate,
    } = req.body;

    if (!permitNumber || !toto || !issueDate || !expiryDate) {
      return res.status(400).json({
        message:
          "Permit number, Toto, issue date and expiry date are required.",
      });
    }

    // VALIDATE TOTO ID
    if (!mongoose.Types.ObjectId.isValid(toto)) {
      return res.status(400).json({
        message: "Invalid Toto reference. Please select a valid Toto.",
      });
    }

    const existingToto = await Toto.findById(toto);

    if (!existingToto) {
      return res.status(404).json({
        message: "Selected Toto was not found.",
      });
    }

    // VALIDATE ROUTE
    if (route) {
      if (!mongoose.Types.ObjectId.isValid(route)) {
        return res.status(400).json({
          message: "Invalid route reference.",
        });
      }

      const existingRoute = await Route.findById(route);

      if (!existingRoute) {
        return res.status(404).json({
          message: "Selected route was not found.",
        });
      }
    }

    // VALIDATE DATES
    const issue = new Date(issueDate);
    const expiry = new Date(expiryDate);

    if (
      Number.isNaN(issue.getTime()) ||
      Number.isNaN(expiry.getTime())
    ) {
      return res.status(400).json({
        message: "Please provide valid permit dates.",
      });
    }

    if (expiry < issue) {
      return res.status(400).json({
        message: "Expiry date cannot be before the issue date.",
      });
    }

    // AUTOMATIC INITIAL STATUS
    const status = isPermitExpired(expiry)
      ? "Expired"
      : "Active";

    const permit = await Permit.create({
      permitNumber,
      toto,
      route: route || null,
      issueDate: issue,
      expiryDate: expiry,
      status,
    });

    const populatedPermit = await populatePermit(
      Permit.findById(permit._id)
    );

    res.status(201).json({
      message: "Permit created successfully.",
      permit: populatedPermit,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This permit number already exists.",
      });
    }

    next(error);
  }
};

// UPDATE PERMIT
const updatePermit = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid permit ID.",
      });
    }

    const existingPermit = await Permit.findById(id);

    if (!existingPermit) {
      return res.status(404).json({
        message: "Permit not found.",
      });
    }

    const allowedFields = [
      "toto",
      "route",
      "issueDate",
      "expiryDate",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // MANUAL STATUS CHANGE
    // Only Revoked is allowed manually.
    // Active and Expired are managed automatically.
    if (req.body.status !== undefined) {
      if (req.body.status !== "Revoked") {
        return res.status(400).json({
          message:
            "You can only manually change a permit status to Revoked. Active and Expired are managed automatically.",
        });
      }

      updates.status = "Revoked";
    }

    // VALIDATE TOTO
    if (updates.toto !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(updates.toto)) {
        return res.status(400).json({
          message: "Invalid Toto reference.",
        });
      }

      const existingToto = await Toto.findById(updates.toto);

      if (!existingToto) {
        return res.status(404).json({
          message: "Selected Toto was not found.",
        });
      }
    }

    // VALIDATE ROUTE
    if (
      updates.route !== undefined &&
      updates.route !== null &&
      updates.route !== ""
    ) {
      if (!mongoose.Types.ObjectId.isValid(updates.route)) {
        return res.status(400).json({
          message: "Invalid route reference.",
        });
      }

      const existingRoute = await Route.findById(updates.route);

      if (!existingRoute) {
        return res.status(404).json({
          message: "Selected route was not found.",
        });
      }
    } else if (updates.route === "") {
      updates.route = null;
    }

    // VALIDATE ISSUE DATE
    if (updates.issueDate !== undefined) {
      updates.issueDate = new Date(updates.issueDate);

      if (Number.isNaN(updates.issueDate.getTime())) {
        return res.status(400).json({
          message: "Invalid issue date.",
        });
      }
    }

    // VALIDATE EXPIRY DATE
    if (updates.expiryDate !== undefined) {
      updates.expiryDate = new Date(updates.expiryDate);

      if (Number.isNaN(updates.expiryDate.getTime())) {
        return res.status(400).json({
          message: "Invalid expiry date.",
        });
      }
    }

    // CHECK FINAL DATES
    const finalIssueDate =
      updates.issueDate || existingPermit.issueDate;

    const finalExpiryDate =
      updates.expiryDate || existingPermit.expiryDate;

    if (finalExpiryDate < finalIssueDate) {
      return res.status(400).json({
        message: "Expiry date cannot be before the issue date.",
      });
    }

    // PRESERVE REVOKED STATUS PERMANENTLY.
    // Otherwise recalculate status when dates are updated.
    if (existingPermit.status === "Revoked") {
      updates.status = "Revoked";
    } else if (updates.status !== "Revoked") {
      updates.status = isPermitExpired(finalExpiryDate)
        ? "Expired"
        : "Active";
    }

    const permit = await Permit.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    const populatedPermit = await populatePermit(
      Permit.findById(permit._id)
    );

    res.json({
      message: "Permit updated successfully.",
      permit: populatedPermit,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE PERMIT
const deletePermit = async (req, res, next) => {
  try {
    const permit = await Permit.findByIdAndDelete(req.params.id);

    if (!permit) {
      return res.status(404).json({
        message: "Permit not found.",
      });
    }

    res.json({
      message: "Permit deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPermits,
  createPermit,
  updatePermit,
  deletePermit,
};