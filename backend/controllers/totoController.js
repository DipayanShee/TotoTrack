
const mongoose = require("mongoose");
const Toto = require("../models/Toto");

// Register a new Toto.
// Public registrations always start as Pending.
const createToto = async (req, res, next) => {
  try {
    const { totoNumber, ownerName, driverName, phone, vehicleModel, route } =
      req.body;

    if (
      typeof totoNumber !== "string" ||
      !totoNumber.trim() ||
      typeof ownerName !== "string" ||
      !ownerName.trim() ||
      typeof driverName !== "string" ||
      !driverName.trim() ||
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return res.status(400).json({
        message: "Toto number, owner, driver and phone are required",
      });
    }

    // Only authenticated admins may assign a route during registration.
    const safeRoute =
      req.user?.role === "admin" && route ? route : null;

    const toto = await Toto.create({
      totoNumber: totoNumber.trim().toUpperCase(),
      ownerName: ownerName.trim(),
      driverName: driverName.trim(),
      phone: phone.trim(),
      vehicleModel:
        typeof vehicleModel === "string" ? vehicleModel.trim() : "",
      route: safeRoute,
      status: "Pending",
    });

    return res.status(201).json({
      message: "Toto registered successfully",
      toto,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This Toto number is already registered",
      });
    }
    next(error);
  }
};

// Get all registrations: authenticated officials and admins.
const getTotos = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    const validStatuses = [
      "Pending",
      "Approved",
      "Rejected",
      "Suspended",
    ];

    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status filter" });
      }
      filter.status = status;
    }

    if (typeof search === "string" && search.trim()) {
      // Escape regex characters so search input is treated as text.
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { totoNumber: { $regex: escapedSearch, $options: "i" } },
        { ownerName: { $regex: escapedSearch, $options: "i" } },
        { driverName: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const totos = await Toto.find(filter)
      .populate("route", "routeCode name")
      .sort({ createdAt: -1 });

    return res.json(totos);
  } catch (error) {
    next(error);
  }
};

// Get one registration.
const getToto = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid Toto ID" });
    }

    const toto = await Toto.findById(req.params.id)
      .populate("route")
      .populate("driver");

    if (!toto) {
      return res.status(404).json({ message: "Toto not found" });
    }

    return res.json(toto);
  } catch (error) {
    next(error);
  }
};

// Update registration details.
// Officials cannot change status, even if they send it in the request.
const updateToto = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid Toto ID" });
    }

    if (
      req.user?.role !== "admin" &&
      req.body.status !== undefined
    ) {
      return res.status(403).json({
        message: "Only admins can change registration status",
      });
    }

    const allowedFields = [
      "totoNumber",
      "ownerName",
      "driverName",
      "phone",
      "vehicleModel",
      "route",
      "notes",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (req.user?.role === "admin" && req.body.status !== undefined) {
      updates.status = req.body.status;
    }

    if (updates.totoNumber !== undefined) {
      if (
        typeof updates.totoNumber !== "string" ||
        !updates.totoNumber.trim()
      ) {
        return res.status(400).json({
          message: "Toto number cannot be empty",
        });
      }
      updates.totoNumber = updates.totoNumber.trim().toUpperCase();
    }

    for (const field of ["ownerName", "driverName", "phone"]) {
      if (updates[field] !== undefined) {
        if (
          typeof updates[field] !== "string" ||
          !updates[field].trim()
        ) {
          return res.status(400).json({
            message: `${field} cannot be empty`,
          });
        }
        updates[field] = updates[field].trim();
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided to update",
      });
    }

    const toto = await Toto.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!toto) {
      return res.status(404).json({ message: "Toto not found" });
    }

    return res.json({
      message: "Toto updated successfully",
      toto,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This Toto number is already registered",
      });
    }
    next(error);
  }
};

// Approve or reject a registration.
// This controller must be mounted behind admin-only middleware.
const updateTotoStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid Toto ID" });
    }

    const { status } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected",
      });
    }

    const toto = await Toto.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!toto) {
      return res.status(404).json({
        message: "Toto registration not found",
      });
    }

    return res.status(200).json({
      message: `Toto registration ${status.toLowerCase()} successfully`,
      toto,
    });
  } catch (error) {
    next(error);
  }
};

// Delete a registration.
// This controller must be mounted behind admin-only middleware.
const deleteToto = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid Toto ID" });
    }

    const toto = await Toto.findByIdAndDelete(req.params.id);

    if (!toto) {
      return res.status(404).json({ message: "Toto not found" });
    }

    return res.json({ message: "Toto deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// Dashboard statistics.
const dashboardStats = async (req, res, next) => {
  try {
    const [total, pending, approved, rejected] = await Promise.all([
      Toto.countDocuments(),
      Toto.countDocuments({ status: "Pending" }),
      Toto.countDocuments({ status: "Approved" }),
      Toto.countDocuments({ status: "Rejected" }),
    ]);

    return res.json({ total, pending, approved, rejected });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createToto,
  getTotos,
  getToto,
  updateToto,
  updateTotoStatus,
  deleteToto,
  dashboardStats,
};
