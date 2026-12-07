
const mongoose = require("mongoose");

const testSessionSchema = new mongoose.Schema(
  {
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

    startedAt: {
      type: Date,
      default: Date.now,
      required: true
    },

    expiresAt: {
      type: Date,
      required: true
    }
  },
  { timestamps: true }
);

// One active session per student per test.
testSessionSchema.index(
  { studentId: 1, testId: 1 },
  { unique: true }
);

module.exports = mongoose.model("TestSession", testSessionSchema);
