
const router = require("express").Router();

const {
  getPermits,
  createPermit,
  updatePermit,
  deletePermit,
} = require("../controllers/permitController");

const {
  protect,
  allowRoles,
} = require("../middleware/authMiddleware");

// All permit endpoints require authentication
router.use(protect);

// Admins and officials can view permits
router.get("/", allowRoles("admin", "official"), getPermits);

// Admins and officials can create permits
router.post("/", allowRoles("admin", "official"), createPermit);

// Admins and officials can update permit details
router.patch("/:id", allowRoles("admin", "official"), updatePermit);

// Only admins can delete permits
router.delete("/:id", allowRoles("admin"), deletePermit);

module.exports = router;
