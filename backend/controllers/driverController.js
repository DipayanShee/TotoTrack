
const mongoose = require("mongoose");
const Driver = require("../models/Driver");

const VALID_STATUSES = ["Active", "Inactive", "Pending"];

// GET ALL DRIVERS
const getDrivers = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};

    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          message: "Invalid driver status",
        });
      }
      filter.status = status;
    }

    if (typeof search === "string" && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
        { licenceNumber: { $regex: escaped, $options: "i" } },
      ];
    }

    const drivers = await Driver.find(filter).sort({ createdAt: -1 });

    res.json(drivers);
  } catch (error) {
    next(error);
  }
};

// CREATE DRIVER
const createDriver = async (req, res, next) => {
  try {
    const { name, phone, licenceNumber, address } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return res.status(400).json({
        message: "Driver name and phone are required",
      });
    }

    const driver = await Driver.create({
      name: name.trim(),
      phone: phone.trim(),
      licenceNumber:
        typeof licenceNumber === "string" ? licenceNumber.trim() : "",
      address: typeof address === "string" ? address.trim() : "",
      status: "Pending",
    });

    res.status(201).json({
      message: "Driver created successfully",
      driver,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE DRIVER DETAILS AND STATUS
const updateDriver = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid driver ID",
      });
    }

    const allowedFields = [
      "name",
      "phone",
      "licenceNumber",
      "address",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "string") {
          return res.status(400).json({
            message: `${field} must be text`,
          });
        }

        updates[field] = req.body[field].trim();
      }
    }

    if (updates.name !== undefined && !updates.name) {
      return res.status(400).json({
        message: "Driver name is required",
      });
    }

    if (updates.phone !== undefined && !updates.phone) {
      return res.status(400).json({
        message: "Driver phone is required",
      });
    }

    // Both Admin and Official can change driver status.
    if (req.body.status !== undefined) {
      if (!VALID_STATUSES.includes(req.body.status)) {
        return res.status(400).json({
          message: "Invalid driver status",
        });
      }

      updates.status = req.body.status;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided",
      });
    }

    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!driver) {
      return res.status(404).json({
        message: "Driver not found",
      });
    }

    res.json({
      message: "Driver updated successfully",
      driver,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE DRIVER
const deleteDriver = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid driver ID",
      });
    }

    const driver = await Driver.findByIdAndDelete(req.params.id);

    if (!driver) {
      return res.status(404).json({
        message: "Driver not found",
      });
    }

    res.json({
      message: "Driver deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
};
