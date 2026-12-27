
const router = require("express").Router();

const {
  getDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
} = require("../controllers/driverController");

const {
  protect,
  allowRoles,
} = require("../middleware/authMiddleware");

// All driver-management routes require login
router.use(protect);

// Admins and officials can view drivers
router.get("/", allowRoles("admin", "official"), getDrivers);

// Admins and officials can add drivers
router.post("/", allowRoles("admin", "official"), createDriver);

// Admins and officials can update driver details
router.patch("/:id", allowRoles("admin", "official"), updateDriver);

// Only admins can delete drivers
router.delete("/:id", allowRoles("admin"), deleteDriver);

module.exports = router;
