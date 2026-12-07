
import { useEffect, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import {
  ClipboardList,
  Clock,
  BookOpen,
  ArrowRight,
  RefreshCw,
  GraduationCap,
  Home,
  LogOut,
} from "lucide-react";
import { motion } from "framer-motion";

import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import "../styles/Dashboard.css";

const StudentTests = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/tests");

      setTests(response.data.tests || response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load available tests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="student-layout">

      {/* STUDENT SIDEBAR */}

      <aside className="student-sidebar">

        <div className="student-sidebar-brand">
          <div className="student-brand-icon">
            <GraduationCap size={27} />
          </div>

          <div>
            <h2>LearnHub</h2>
            <span>Learning Platform</span>
          </div>
        </div>

        <div className="student-sidebar-label">
          LEARNING MENU
        </div>

        <nav className="student-sidebar-nav">

          <NavLink
            to="/student/dashboard"
            className={({ isActive }) =>
              isActive
                ? "student-nav-link active"
                : "student-nav-link"
            }
          >
            <Home size={19} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/student/courses"
            className={({ isActive }) =>
              isActive
                ? "student-nav-link active"
                : "student-nav-link"
            }
          >
            <BookOpen size={19} />
            <span>My Courses</span>
          </NavLink>

          <NavLink
            to="/student/tests"
            className={({ isActive }) =>
              isActive
                ? "student-nav-link active"
                : "student-nav-link"
            }
          >
            <ClipboardList size={19} />
            <span>My Tests</span>
          </NavLink>

        </nav>

        <div className="student-sidebar-bottom">

          <div className="student-sidebar-user">

            <div className="student-user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "S"}
            </div>

            <div className="student-user-info">
              <strong>{user?.name || "Student"}</strong>
              <span>Student Account</span>
            </div>

          </div>

          <button
            className="student-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>

      </aside>

      {/* MAIN TEST CONTENT */}

      <main className="student-main-content">

        <div className="dashboard-container student-tests-page">

          {/* Hero Section */}

          <motion.section
            className="student-tests-hero"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >

            <div>
              <span className="student-tests-eyebrow">
                <ClipboardList size={15} />
                TEST CENTER
              </span>

              <h1>Test Your Knowledge</h1>

              <p>
                Challenge yourself, evaluate your understanding,
                and track your learning progress.
              </p>
            </div>

            <div className="student-tests-hero-icon">
              <ClipboardList size={85} strokeWidth={1.4} />
            </div>

          </motion.section>

          {/* Available Tests */}

          <div className="student-tests-heading">

            <div>
              <h2>Available Tests</h2>
              <p>Choose a test from your enrolled courses.</p>
            </div>

            <button
              className="refresh-button"
              onClick={fetchTests}
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>

          {/* Error */}

          {error && (
            <div className="marketplace-error">
              {error}
            </div>
          )}

          {/* Loading */}

          {loading ? (

            <div className="dashboard-loading">
              Loading available tests...
            </div>

          ) : tests.length === 0 ? (

            <div className="student-tests-empty">
              <ClipboardList size={48} />

              <h3>No tests available</h3>

              <p>
                There are currently no tests available for your
                enrolled courses.
              </p>
            </div>

          ) : (

            <div className="student-tests-grid">

              {tests.map((test, index) => (

                <motion.article
                  key={test._id}
                  className="student-test-card"
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.08,
                  }}
                  whileHover={{ y: -6 }}
                >

                  <div className="student-test-card-top">

                    <div className="student-test-icon">
                      <ClipboardList size={27} />
                    </div>

                    <span className="student-test-status">
                      Active
                    </span>

                  </div>

                  <h3>{test.title}</h3>

                  <p className="student-test-description">
                    {test.description ||
                      "Test your understanding of this course."}
                  </p>

                  <div className="student-test-meta">

                    <span>
                      <Clock size={16} />
                      {test.duration} minutes
                    </span>

                    <span>
                      <BookOpen size={16} />
                      {test.questions?.length || 0} Questions
                    </span>

                  </div>

                  <div className="student-test-divider" />

                  <button
                    className="student-start-test-button"
                    onClick={() =>
                      navigate(`/student/tests/${test._id}`)
                    }
                  >
                    Start Test
                    <ArrowRight size={17} />
                  </button>

                </motion.article>

              ))}

            </div>

          )}

          {/* Back to Dashboard */}

          <div className="student-tests-back">

            <button
              onClick={() => navigate("/student/dashboard")}
              className="marketplace-back-button"
            >
              Back to Dashboard
            </button>

          </div>

        </div>

      </main>

    </div>
  );
};

export default StudentTests;
