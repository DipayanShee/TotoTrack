
const router = require("express").Router();

const {
  getRoutes,
  createRoute,
  updateRoute,
  deleteRoute,
} = require("../controllers/routeController");

const {
  protect,
  allowRoles,
} = require("../middleware/authMiddleware");

// All route-management endpoints require login
router.use(protect);

// Admins and officials can view routes
router.get("/", allowRoles("admin", "official"), getRoutes);

// Admins and officials can create routes
router.post("/", allowRoles("admin", "official"), createRoute);

// Admins and officials can update routes
router.patch("/:id", allowRoles("admin", "official"), updateRoute);

// Only admins can delete routes
router.delete("/:id", allowRoles("admin"), deleteRoute);

module.exports = router;
