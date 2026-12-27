
const mongoose = require("mongoose");
const Route = require("../models/Route");

// GET ALL ROUTES
const getRoutes = async (req, res, next) => {
  try {
    const routes = await Route.find().sort({ routeCode: 1 });
    res.json(routes);
  } catch (error) {
    next(error);
  }
};

// CREATE ROUTE
const createRoute = async (req, res, next) => {
  try {
    const {
      routeCode,
      name,
      startPoint,
      stops,
      maxTotos,
    } = req.body;

    // Accept both frontend field names.
    const destination = req.body.destination ?? req.body.endPoint;
    const distanceKm = req.body.distanceKm ?? req.body.distance;

    if (
      typeof routeCode !== "string" ||
      !routeCode.trim() ||
      typeof name !== "string" ||
      !name.trim() ||
      typeof startPoint !== "string" ||
      !startPoint.trim() ||
      typeof destination !== "string" ||
      !destination.trim()
    ) {
      return res.status(400).json({
        message:
          "Route code, name, start point and destination are required",
      });
    }

    if (
      stops !== undefined &&
      !Array.isArray(stops) &&
      typeof stops !== "string"
    ) {
      return res.status(400).json({
        message: "Stops must be an array or comma-separated text",
      });
    }

    const parsedStops = Array.isArray(stops)
      ? stops
      : typeof stops === "string"
        ? stops.split(",")
        : [];

    if (!parsedStops.every((stop) => typeof stop === "string")) {
      return res.status(400).json({
        message: "Every stop must be text",
      });
    }

    const parsedDistance =
      distanceKm === undefined || distanceKm === ""
        ? 0
        : Number(distanceKm);

    if (!Number.isFinite(parsedDistance) || parsedDistance < 0) {
      return res.status(400).json({
        message: "Distance must be a valid non-negative number",
      });
    }

    const route = await Route.create({
      routeCode: routeCode.trim().toUpperCase(),
      name: name.trim(),
      startPoint: startPoint.trim(),
      destination: destination.trim(),
      stops: parsedStops.map((stop) => stop.trim()).filter(Boolean),
      distanceKm: parsedDistance,
      ...(maxTotos !== undefined && {
        maxTotos: Number(maxTotos),
      }),
    });

    res.status(201).json({
      message: "Route created successfully",
      route,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This route code already exists",
      });
    }
    next(error);
  }
};

// UPDATE ROUTE
const updateRoute = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid route ID",
      });
    }

    const allowedFields = [
      "routeCode",
      "name",
      "startPoint",
      "stops",
      "maxTotos",
      "active",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Support both frontend and database field names.
    if (req.body.destination !== undefined || req.body.endPoint !== undefined) {
      updates.destination = req.body.destination ?? req.body.endPoint;
    }

    if (req.body.distanceKm !== undefined || req.body.distance !== undefined) {
      updates.distanceKm = Number(
        req.body.distanceKm ?? req.body.distance
      );
    }

    if (typeof updates.routeCode === "string") {
      updates.routeCode = updates.routeCode.trim().toUpperCase();
    }

    for (const field of ["name", "startPoint", "destination"]) {
      if (updates[field] !== undefined) {
        if (
          typeof updates[field] !== "string" ||
          !updates[field].trim()
        ) {
          return res.status(400).json({
            message: `${field} is required`,
          });
        }
        updates[field] = updates[field].trim();
      }
    }

    if (updates.stops !== undefined) {
      if (typeof updates.stops === "string") {
        updates.stops = updates.stops.split(",");
      }

      if (
        !Array.isArray(updates.stops) ||
        !updates.stops.every((stop) => typeof stop === "string")
      ) {
        return res.status(400).json({
          message: "Stops must be an array of text values",
        });
      }

      updates.stops = updates.stops
        .map((stop) => stop.trim())
        .filter(Boolean);
    }

    if (
      updates.distanceKm !== undefined &&
      (!Number.isFinite(updates.distanceKm) || updates.distanceKm < 0)
    ) {
      return res.status(400).json({
        message: "Invalid distance",
      });
    }

    if (
      updates.maxTotos !== undefined &&
      (!Number.isInteger(Number(updates.maxTotos)) ||
        Number(updates.maxTotos) < 1)
    ) {
      return res.status(400).json({
        message: "Maximum Totos must be at least 1",
      });
    }

    if (updates.maxTotos !== undefined) {
      updates.maxTotos = Number(updates.maxTotos);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided",
      });
    }

    const route = await Route.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!route) {
      return res.status(404).json({
        message: "Route not found",
      });
    }

    res.json({
      message: "Route updated successfully",
      route,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This route code already exists",
      });
    }
    next(error);
  }
};

// DELETE ROUTE
const deleteRoute = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid route ID",
      });
    }

    const route = await Route.findByIdAndDelete(req.params.id);

    if (!route) {
      return res.status(404).json({
        message: "Route not found",
      });
    }

    res.json({
      message: "Route deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRoutes,
  createRoute,
  updateRoute,
  deleteRoute,
};
