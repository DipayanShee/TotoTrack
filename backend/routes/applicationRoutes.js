const router = require("express").Router();

const {
  getApplications,
  createApplication,
  reviewApplication,
  deleteApplication,
} = require("../controllers/applicationController");

const {
  protect,
  allowRoles,
} = require("../middleware/authMiddleware");

// All application-management endpoints require login
router.use(protect);

// Admin and Officials can view applications
router.get(
  "/",
  allowRoles("admin", "official"),
  getApplications
);

// Admin and Officials can create applications
router.post(
  "/",
  allowRoles("admin", "official"),
  createApplication
);

// Admin and Officials can review applications
router.patch(
  "/:id/review",
  allowRoles("admin", "official"),
  reviewApplication
);

// Only Admin can delete applications
router.delete(
  "/:id",
  allowRoles("admin"),
  deleteApplication
);

module.exports = router;