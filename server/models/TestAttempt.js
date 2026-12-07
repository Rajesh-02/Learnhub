
const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  selectedOption: {
    type: Number,
    default: null,
    min: 0
  },
  isCorrect: {
    type: Boolean,
    required: true
  },
  marksAwarded: {
    type: Number,
    required: true,
    min: 0
  }
});

const testAttemptSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  testId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Test",
    required: true
  },
  answers: {
    type: [answerSchema],
    default: []
  },
  score: {
    type: Number,
    required: true,
    min: 0
  },
  totalMarks: {
    type: Number,
    required: true,
    min: 0
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// A student can submit a particular test only once.
testAttemptSchema.index(
  { studentId: 1, testId: 1 },
  { unique: true }
);

module.exports = mongoose.model("TestAttempt", testAttemptSchema);
