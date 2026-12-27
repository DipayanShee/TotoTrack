
const router = require("express").Router();

const {
  createToto,
  getTotos,
  getToto,
  updateToto,
  updateTotoStatus,
  deleteToto,
  dashboardStats,
} = require("../controllers/totoController");

const {
  protect,
  allowRoles,
} = require("../middleware/authMiddleware");

// Public: Toto owners can submit registration without logging in
router.post("/public-register", createToto);

// Everything below this line requires a valid login
router.use(protect);

// Both officials and admins can view registrations and dashboard statistics
router.get("/stats", allowRoles("admin", "official"), dashboardStats);
router.get("/", allowRoles("admin", "official"), getTotos);
router.get("/:id", allowRoles("admin", "official"), getToto);

// Both roles may edit registration details.
// The controller must prevent officials from changing status.
router.patch("/:id", allowRoles("admin", "official"), updateToto);

// Admin only: approve or reject a registration
router.patch("/:id/status", allowRoles("admin"), updateTotoStatus);

// Admin only: delete a registration
router.delete("/:id", allowRoles("admin"), deleteToto);

// Admin only: create registrations from the dashboard
router.post("/", allowRoles("admin"), createToto);

module.exports = router;
