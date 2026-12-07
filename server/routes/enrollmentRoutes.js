
const express = require("express");

const {
  enrollInCourse,
  getMyCourses,
  getCourseStudents,
} = require("../controllers/enrollmentController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// Student APIs
router.post(
  "/:courseId",
  authorizeRoles("student"),
  enrollInCourse
);

router.get(
  "/my-courses",
  authorizeRoles("student"),
  getMyCourses
);

// Admin API
router.get(
  "/course/:courseId/students",
  authorizeRoles("admin"),
  getCourseStudents
);

module.exports = router;
