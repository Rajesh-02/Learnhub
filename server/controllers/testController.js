
const mongoose = require("mongoose");
const Test = require("../models/Test");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const TestAttempt = require("../models/TestAttempt");
const TestSession = require("../models/TestSession");

// ADMIN: Create a test
const createTest = async (req, res) => {
  try {
    const { title, description, courseId, questions, duration, status } = req.body;

    if (!title || !courseId || !questions?.length || !duration) {
      return res.status(400).json({
        success: false,
        message: "Title, course, questions and duration are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID"
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    const test = await Test.create({
      title,
      description,
      courseId,
      questions,
      duration,
      status: status || "active",
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: "Test created successfully",
      data: test
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ADMIN: Get all tests
// STUDENT: Get active tests for enrolled courses
const getTests = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "student") {
      const enrollments = await Enrollment.find({
        studentId: req.user._id
      }).select("courseId");

      const courseIds = enrollments.map(item => item.courseId);

      filter = {
        courseId: { $in: courseIds },
        status: "active"
      };
    }

    const tests = await Test.find(filter)
      .populate("courseId", "title")
      .sort({ createdAt: -1 });

    const safeTests = tests.map(test => ({
      _id: test._id,
      title: test.title,
      description: test.description,
      courseId: test.courseId,
      duration: test.duration,
      status: test.status,
      totalQuestions: test.questions.length,
      totalMarks: test.questions.reduce((sum, q) => sum + q.marks, 0)
    }));

    res.status(200).json({
      success: true,
      count: safeTests.length,
      data: safeTests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get a test for taking it (never send correct answers)


const getTestById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID"
      });
    }

    const test = await Test.findById(req.params.id)
      .populate("courseId", "title status");

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found"
      });
    }

    let testSession = null;

    if (req.user.role === "student") {
      if (test.status !== "active") {
        return res.status(403).json({
          success: false,
          message: "This test is not active"
        });
      }

      if (!test.courseId) {
        return res.status(404).json({
          success: false,
          message: "The course associated with this test no longer exists"
        });
      }

      if (test.courseId.status !== "active") {
        return res.status(403).json({
          success: false,
          message: "The course is not active"
        });
      }

      const enrollment = await Enrollment.findOne({
        studentId: req.user._id,
        courseId: test.courseId._id
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: "You must enroll in this course before taking the test"
        });
      }

      const existingAttempt = await TestAttempt.findOne({
        studentId: req.user._id,
        testId: test._id
      });

      if (existingAttempt) {
        return res.status(409).json({
          success: false,
          message: "You have already submitted this test"
        });
      }

      // Find an existing session or create a new one.
      testSession = await TestSession.findOne({
        studentId: req.user._id,
        testId: test._id
      });

      if (!testSession) {
        const startedAt = new Date();

        const expiresAt = new Date(
          startedAt.getTime() + test.duration * 60 * 1000
        );

        testSession = await TestSession.create({
          studentId: req.user._id,
          testId: test._id,
          startedAt,
          expiresAt
        });
      }

      // Do not allow a student to restart an expired session.
      if (testSession.expiresAt <= new Date()) {
        return res.status(410).json({
          success: false,
          message: "Your test time has expired. You cannot restart this test."
        });
      }
    }

    const safeTest = {
      _id: test._id,
      title: test.title,
      description: test.description,
      courseId: test.courseId,
      duration: test.duration,
      totalQuestions: test.questions.length,
      totalMarks: test.questions.reduce(
        (sum, question) => sum + question.marks,
        0
      ),
      questions: test.questions.map((question, index) => ({
        _id: question._id,
        questionText: question.questionText,
        options: question.options,
        marks: question.marks,
        questionNumber: index + 1
      }))
    };

    if (testSession) {
      safeTest.startedAt = testSession.startedAt;
      safeTest.expiresAt = testSession.expiresAt;
      safeTest.remainingSeconds = Math.max(
        0,
        Math.ceil((testSession.expiresAt.getTime() - Date.now()) / 1000)
      );
    }

    return res.status(200).json({
      success: true,
      data: safeTest
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ADMIN: Update a test
const updateTest = async (req, res) => {
  try {
    const { title, description, questions, duration, status } = req.body;

    const test = await Test.findById(req.params.id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found"
      });
    }

    if (title !== undefined) test.title = title;
    if (description !== undefined) test.description = description;
    if (questions !== undefined) test.questions = questions;
    if (duration !== undefined) test.duration = duration;
    if (status !== undefined) test.status = status;

    await test.save();

    res.status(200).json({
      success: true,
      message: "Test updated successfully",
      data: test
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ADMIN: Delete a test
const deleteTest = async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found"
      });
    }

    await Test.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Test deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// STUDENT: Submit answers and calculate score on backend

const submitTest = async (req, res) => {
  try {
    const { answers } = req.body;
    const testId = req.params.id;

    // 1. Validate test ID
    if (!mongoose.Types.ObjectId.isValid(testId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID"
      });
    }

    // 2. Validate answers
    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Answers must be an array"
      });
    }

    // 3. Find active test
    const test = await Test.findById(testId);

    if (!test || test.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "Active test not found"
      });
    }

    // 4. Check course status
    const course = await Course.findById(test.courseId);

    if (!course || course.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Course is not active"
      });
    }

    // 5. Check student enrollment
    const enrollment = await Enrollment.findOne({
      studentId: req.user._id,
      courseId: test.courseId
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course"
      });
    }

    // 6. Prevent duplicate submissions
    const existingAttempt = await TestAttempt.findOne({
      studentId: req.user._id,
      testId
    });

    if (existingAttempt) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted this test"
      });
    }

    // 7. Check test session and duration
    const testSession = await TestSession.findOne({
      studentId: req.user._id,
      testId: test._id
    });

    if (!testSession) {
      return res.status(403).json({
        success: false,
        message: "Test session not found. Please start the test first."
      });
    }

    if (new Date() > testSession.expiresAt) {
      return res.status(410).json({
        success: false,
        message: "Test time has expired. Submission is not allowed."
      });
    }

    // 8. Validate submitted answers
    const questionIds = new Set(
      test.questions.map(q => q._id.toString())
    );

    const submittedIds = new Set();

    for (const answer of answers) {
      if (
        !answer ||
        !mongoose.Types.ObjectId.isValid(answer.questionId) ||
        !Number.isInteger(answer.selectedOption)
      ) {
        return res.status(400).json({
          success: false,
          message: "Each answer must contain a valid questionId and selectedOption"
        });
      }

      if (
        !questionIds.has(answer.questionId) ||
        submittedIds.has(answer.questionId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Unknown or duplicate question answer"
        });
      }

      const question = test.questions.id(answer.questionId);

      if (
        answer.selectedOption < 0 ||
        answer.selectedOption >= question.options.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Selected option is invalid"
        });
      }

      submittedIds.add(answer.questionId);
    }

    // 9. Calculate score on the backend
    let score = 0;

    const totalMarks = test.questions.reduce(
      (sum, q) => sum + q.marks,
      0
    );

    const evaluatedAnswers = test.questions.map(question => {
      const submitted = answers.find(
        answer => answer.questionId === question._id.toString()
      );

      const selectedOption = submitted
        ? submitted.selectedOption
        : null;

      const isCorrect =
        selectedOption === question.correctAnswer;

      if (isCorrect) {
        score += question.marks;
      }

      return {
        questionId: question._id,
        selectedOption,
        isCorrect,
        marksAwarded: isCorrect ? question.marks : 0
      };
    });

    // 10. Save test attempt
    const attempt = await TestAttempt.create({
      studentId: req.user._id,
      testId: test._id,
      answers: evaluatedAnswers,
      score,
      totalMarks,
      submittedAt: new Date()
    });

    // 11. Delete completed test session
    await TestSession.deleteOne({
      studentId: req.user._id,
      testId: test._id
    });

    // 12. Send result
    return res.status(201).json({
      success: true,
      message: "Test submitted successfully",
      data: {
        attemptId: attempt._id,
        score,
        totalMarks,
        percentage: totalMarks
          ? Number(((score / totalMarks) * 100).toFixed(2))
          : 0,
        answers: evaluatedAnswers
      }
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted this test"
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};



// STUDENT: View own test history
const getMyTestResults = async (req, res) => {
  try {
    const attempts = await TestAttempt.find({
      studentId: req.user._id
    })
      .populate({
        path: "testId",
        select: "title description courseId duration",
        populate: {
          path: "courseId",
          select: "title"
        }
      })
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: attempts.length,
      data: attempts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ADMIN: View all student attempts for a particular test
const getTestAttempts = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test ID"
      });
    }

    const test = await Test.findById(req.params.id);

    if (!test) {
      return res.status(404).json({
        success: false,
        message: "Test not found"
      });
    }

    const attempts = await TestAttempt.find({
      testId: req.params.id
    })
      .populate("studentId", "name email")
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      testTitle: test.title,
      count: attempts.length,
      data: attempts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  createTest,
  getTests,
  getTestById,
  updateTest,
  deleteTest,
  submitTest,
  getMyTestResults,
  getTestAttempts
};
