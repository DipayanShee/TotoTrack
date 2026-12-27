
const router = require("express").Router();

const {
  register,
  login,
  getMe,
} = require("../controllers/authController");

const {
  protect,
  allowRoles,
} = require("../middleware/authMiddleware");

// Public: login
router.post("/login", login);

// Admin only: create official accounts
router.post(
  "/register",
  protect,
  allowRoles("admin"),
  register
);

// Logged-in user: get own profile
router.get("/me", protect, getMe);

module.exports = router;
