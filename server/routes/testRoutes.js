
const express = require("express");

const {
  createTest,
  getTests,
  getTestById,
  updateTest,
  deleteTest,
  submitTest,
  getMyTestResults,
  getTestAttempts
} = require("../controllers/testController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// Student: View own test history
router.get("/my-results", authorizeRoles("student"), getMyTestResults);

// Admin: View attempts for a particular test
router.get("/:id/attempts", authorizeRoles("admin"), getTestAttempts);

// Admin and students: List tests
router.get("/", getTests);

// Admin: Create a test
router.post("/", authorizeRoles("admin"), createTest);

// Student: Submit test
router.post("/:id/submit", authorizeRoles("student"), submitTest);

// Admin: Update and delete tests
router.put("/:id", authorizeRoles("admin"), updateTest);
router.delete("/:id", authorizeRoles("admin"), deleteTest);

// Get test by ID — keep this last among GET routes
router.get("/:id", getTestById);

module.exports = router;
