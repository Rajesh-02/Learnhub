
const mongoose = require("mongoose");
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// Student enrolls in a course
const enrollInCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const course = await Course.findById(courseId);

    if (!course || course.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "Active course not found",
      });
    }

    const enrollment = await Enrollment.create({
      studentId: req.user._id,
      courseId,
    });

    return res.status(201).json({
      success: true,
      message: "Course enrollment successful",
      enrollment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You are already enrolled in this course",
      });
    }

    console.error("Enrollment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to enroll in course",
    });
  }
};

// Student views enrolled courses
const getMyCourses = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({
      studentId: req.user._id,
    })
      .populate("courseId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments,
    });
  } catch (error) {
    console.error("My courses error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch enrolled courses",
    });
  }
};

// Admin views enrolled students
const getCourseStudents = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const enrollments = await Enrollment.find({ courseId })
      .populate("studentId", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      course: {
        id: course._id,
        title: course.title,
      },
      count: enrollments.length,
      students: enrollments,
    });
  } catch (error) {
    console.error("Course students error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch enrolled students",
    });
  }
};

module.exports = {
  enrollInCourse,
  getMyCourses,
  getCourseStudents,
};
