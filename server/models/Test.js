const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, "Question text is required"],
    trim: true
  },
  options: {
    type: [String],
    required: true,
    validate: {
      validator: function (options) {
        return options.length >= 2 && options.every(option => option.trim());
      },
      message: "Each question must have at least two non-empty options"
    }
  },
  correctAnswer: {
    type: Number,
    required: true,
    min: 0
  },
  marks: {
    type: Number,
    default: 1,
    min: 1
  }
});

const testSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Test title is required"],
    trim: true
  },
  description: {
    type: String,
    trim: true,
    default: ""
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true
  },
  questions: {
    type: [questionSchema],
    validate: {
      validator: questions => questions.length > 0,
      message: "A test must contain at least one question"
    }
  },
  duration: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active"
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
}, { timestamps: true });

// Ensure every correctAnswer points to an existing option.
testSchema.pre("validate", function () {
  for (const question of this.questions) {
    if (question.correctAnswer >= question.options.length) {
      question.invalidate(
        "correctAnswer",
        "Correct answer must refer to an existing option"
      );
    }
  }
});

module.exports = mongoose.model("Test", testSchema);