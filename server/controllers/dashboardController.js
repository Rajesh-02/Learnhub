
const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Test = require("../models/Test");
const TestAttempt = require("../models/TestAttempt");

const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalStudents,
      totalCourses,
      activeCourses,
      totalTests,
      totalAttempts,
      recentEnrollments,
      recentSubmissions
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),

      Course.countDocuments(),

      Course.countDocuments({ status: "active" }),

      Test.countDocuments(),

      TestAttempt.countDocuments(),

      Enrollment.find()
        .populate("studentId", "name email")
        .populate("courseId", "title")
        .sort({ createdAt: -1 })
        .limit(5),

      TestAttempt.find()
        .populate("studentId", "name email")
        .populate("testId", "title")
        .sort({ submittedAt: -1 })
        .limit(5)
    ]);

    res.status(200).json({
      success: true,
      dashboard: {
        totalStudents,
        totalCourses,
        activeCourses,
        totalTests,
        totalAttempts,
        recentEnrollments,
        recentSubmissions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAdminDashboard
};
