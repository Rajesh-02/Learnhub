
const express = require("express");

const {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
} = require("../controllers/courseController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// All course APIs require login
router.use(protect);

// Admin and Student
router.get("/", getCourses);
router.get("/:id", getCourseById);

// Admin only
router.post("/", authorizeRoles("admin"), createCourse);
router.put("/:id", authorizeRoles("admin"), updateCourse);
router.delete("/:id", authorizeRoles("admin"), deleteCourse);

module.exports = router;
