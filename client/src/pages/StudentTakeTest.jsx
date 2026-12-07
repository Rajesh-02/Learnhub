
import { useEffect, useState } from "react";
import { useNavigate, useParams, NavLink } from "react-router-dom";
import {
  Home,
  BookOpen,
  ClipboardList,
  LogOut,
  Clock,
  ChevronLeft,
  ChevronRight,
  Send,
  GraduationCap,
} from "lucide-react";
import { motion } from "framer-motion";

import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import "../styles/Dashboard.css";

const StudentTakeTest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
const [autoSubmitTriggered, setAutoSubmitTriggered] = useState(false);
  // Load test
  useEffect(() => {
    const fetchTest = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/tests/${id}`);
        const testData = response.data.data || response.data.test;

        if (!testData) {
          throw new Error("Test information was not returned by the server.");
        }

        setTest(testData);
        setTimeLeft(
  testData.remainingSeconds ??
  (testData.duration || 30) * 60
);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load this test."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTest();
  }, [id]);

  // Submit test
  const handleSubmit = async (isTimeUp = false) => {
    if (submitting || result) return;

    if (!isTimeUp) {
      const confirmed = window.confirm(
        "Are you sure you want to submit your test?"
      );

      if (!confirmed) return;
    }

    try {
      setSubmitting(true);
      setError("");

      const formattedAnswers = Object.entries(answers).map(
        ([questionId, selectedOption]) => ({
          questionId,
          selectedOption,
        })
      );

      const response = await api.post(`/tests/${id}/submit`, {
        answers: formattedAnswers,
      });

      setResult(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit your test."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Countdown timer
// Countdown timer
useEffect(() => {
  if (timeLeft === null || result || submitting || loading || !test) {
    return;
  }

  if (timeLeft <= 0) {
    if (!autoSubmitTriggered) {
      setAutoSubmitTriggered(true);
      handleSubmit(true);
    }
    return;
  }

  const timer = setTimeout(() => {
    setTimeLeft((previous) => Math.max(0, previous - 1));
  }, 1000);

  return () => clearTimeout(timer);
}, [
  timeLeft,
  result,
  submitting,
  loading,
  test,
  autoSubmitTriggered
]);

  // Select an answer
  const handleAnswer = (questionId, optionIndex) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: optionIndex,
    }));
  };

  // Format timer
  const formatTime = (seconds) => {
    const safeSeconds = Math.max(0, seconds);
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const questions = test?.questions || [];
  const question = questions[currentQuestion];

  const answeredCount = Object.keys(answers).length;

  // Shared student sidebar
  const renderSidebar = () => (
    <aside className="student-sidebar">
      <div className="sidebar-brand">
        <GraduationCap size={30} />
        <span>LearnHub</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/student/dashboard">
          <Home size={19} /> Dashboard
        </NavLink>

        <NavLink to="/student/courses">
          <BookOpen size={19} /> My Courses
        </NavLink>

        <NavLink to="/student/tests" className="active">
          <ClipboardList size={19} /> My Tests
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "S"}
          </div>

          <div>
            <strong>{user?.name || "Student"}</strong>
            <span>Student</span>
          </div>
        </div>

        <button className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );

  // Loading screen
  if (loading) {
    return (
      <div className="student-layout">
        {renderSidebar()}

        <main className="student-main-content">
          <div className="dashboard-loading">
            Loading test...
          </div>
        </main>
      </div>
    );
  }

  // Error screen
  if (error && !test) {
    return (
      <div className="student-layout">
        {renderSidebar()}

        <main className="student-main-content">
          <div className="take-test-page">
            <div className="student-tests-empty">
              <p>{error}</p>

              <button onClick={() => navigate("/student/tests")}>
                Back to My Tests
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Result screen
  if (result) {
    const score = result.score ?? 0;
    const totalMarks = result.totalMarks ?? 0;
    const percentage = result.percentage ?? 0;

    return (
      <div className="student-layout">
        {renderSidebar()}

        <main className="student-main-content">
          <motion.div
            className="test-result-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="test-result-icon">✓</div>

            <h1>Test Submitted!</h1>

            <p>
              Your answers have been submitted successfully.
            </p>

            <div className="test-result-score">
              <strong>
                {score}/{totalMarks}
              </strong>

              <span>Your Score</span>
            </div>

            <h2>{percentage}%</h2>

            <p>Percentage achieved</p>

            <button
              className="test-submit-button"
              onClick={() => navigate("/student/tests")}
            >
              Back to My Tests
            </button>
          </motion.div>
        </main>
      </div>
    );
  }

  // Test screen
  return (
    <div className="student-layout">
      {renderSidebar()}

      <main className="student-main-content">
        <div className="take-test-page">

          {/* Test Header */}
          <div className="take-test-header">
            <div>
              <span className="student-tests-eyebrow">
                ASSESSMENT
              </span>

              <h1>{test?.title}</h1>

              <p>{test?.description}</p>
            </div>

            <div className="test-timer">
              <Clock size={20} />

              <div>
                <span>Time Remaining</span>

                <strong>
                  {formatTime(timeLeft ?? 0)}
                </strong>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          {/* Question Progress */}
          <div className="take-test-progress">
            <div>
              <span>
                Question {currentQuestion + 1} of {questions.length}
              </span>

              <span>
                {answeredCount} Answered
              </span>
            </div>

            <div className="take-test-progress-track">
              <div
                style={{
                  width: `${
                    questions.length
                      ? (answeredCount / questions.length) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Question Card */}
          {question ? (
            <motion.section
              key={question._id}
              className="take-test-question-card"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="take-test-question-top">
                <span>
                  QUESTION {currentQuestion + 1}
                </span>

                <span>
                  {question.marks} Marks
                </span>
              </div>

              <h2>{question.questionText}</h2>

              {/* Answer Options */}
              <div className="take-test-options">
                {(question.options || []).map((option, index) => (
                  <label
                    key={index}
                    className={`take-test-option ${
                      answers[question._id] === index
                        ? "selected"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${question._id}`}
                      checked={answers[question._id] === index}
                      onChange={() =>
                        handleAnswer(question._id, index)
                      }
                    />

                    <span className="take-test-option-letter">
                      {String.fromCharCode(65 + index)}
                    </span>

                    <span>{option}</span>
                  </label>
                ))}
              </div>

              {/* Navigation Buttons */}
              <div className="take-test-navigation">
                <button
                  className="test-previous-button"
                  disabled={currentQuestion === 0 || submitting}
                  onClick={() =>
                    setCurrentQuestion((previous) => previous - 1)
                  }
                >
                  <ChevronLeft size={18} />
                  Previous
                </button>

                {currentQuestion < questions.length - 1 ? (
                  <button
                    className="test-next-button"
                    disabled={submitting}
                    onClick={() =>
                      setCurrentQuestion((previous) => previous + 1)
                    }
                  >
                    Next
                    <ChevronRight size={18} />
                  </button>
                ) : (
                  <button
                    className="test-submit-button"
                    disabled={submitting}
                    onClick={() => handleSubmit(false)}
                  >
                    <Send size={17} />

                    {submitting
                      ? "Submitting..."
                      : "Submit Test"}
                  </button>
                )}
              </div>
            </motion.section>
          ) : (
            <div className="student-tests-empty">
              <p>No questions are available in this test.</p>

              <button onClick={() => navigate("/student/tests")}>
                Back to My Tests
              </button>
            </div>
          )}

          <p className="take-test-reminder">
            Please review your answers before submitting.
            You can navigate between questions using Previous and Next.
          </p>
        </div>
      </main>
    </div>
  );
};

export default StudentTakeTest;
