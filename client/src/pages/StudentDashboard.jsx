
import { useEffect, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import {
  BookOpen,
  ClipboardList,
  GraduationCap,
  RefreshCw,
  Trophy,
  ArrowRight,
  Clock,
  CheckCircle,
  Home,
  UserRound,
  LogOut,
} from "lucide-react";
import { motion } from "framer-motion";

import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import "../styles/Dashboard.css";

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch student dashboard data
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [courseResponse, resultResponse] = await Promise.all([
        api.get("/enrollments/my-courses"),
        api.get("/tests/my-results"),
      ]);

      setCourses(
        courseResponse.data.enrollments ||
        courseResponse.data.courses ||
        courseResponse.data.data ||
        []
      );

      setResults(
        resultResponse.data.results ||
        resultResponse.data.attempts ||
        resultResponse.data.data ||
        []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Calculate completed courses
  const completedCourses = courses.filter(
    (item) => item.status === "completed"
  ).length;

  // Calculate average test score
  const averageScore =
    results.length > 0
      ? Math.round(
          results.reduce((total, item) => {
            const percentage =
              item.totalMarks > 0
                ? (item.score / item.totalMarks) * 100
                : 0;

            return total + percentage;
          }, 0) / results.length
        )
      : 0;

  // Dashboard statistics
  const stats = [
    {
      title: "Enrolled Courses",
      value: courses.length,
      icon: <BookOpen />,
      color: "student-stat-purple",
      caption: "Your learning journey",
    },
    {
      title: "Tests Attempted",
      value: results.length,
      icon: <ClipboardList />,
      color: "student-stat-blue",
      caption: "Keep practicing",
    },
    {
      title: "Completed Courses",
      value: completedCourses,
      icon: <GraduationCap />,
      color: "student-stat-green",
      caption: "Learning milestones",
    },
    {
      title: "Average Test Score",
      value: `${averageScore}%`,
      icon: <Trophy />,
      color: "student-stat-orange",
      caption: "Your test performance",
    },
  ];

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading your learning dashboard...
      </div>
    );
  }

  return (
    <div className="student-layout">

      {/* =========================
          STUDENT SIDEBAR
      ========================== */}

      <aside className="student-sidebar">

        {/* Brand */}
        <div className="student-sidebar-brand">
          <div className="student-brand-icon">
            <GraduationCap size={27} />
          </div>

          <div>
            <h2>LearnHub</h2>
            <span>Learning Platform</span>
          </div>
        </div>

        {/* Navigation Label */}
        <div className="student-sidebar-label">
          LEARNING MENU
        </div>

        {/* Navigation Links */}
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

        {/* Sidebar Bottom */}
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

      {/* =========================
          MAIN DASHBOARD CONTENT
      ========================== */}

      <main className="student-main-content">

        <div className="dashboard-container student-dashboard">

          {/* Welcome Banner */}
          <motion.section
            className="student-welcome-banner"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="welcome-content">

              <span className="welcome-label">
                YOUR LEARNING SPACE
              </span>

              <h1>
                Welcome back, {user?.name || "Student"}!
              </h1>

              <p>
                Every lesson brings you one step closer to your goals.
                Keep learning and growing every day.
              </p>

              <button
                className="welcome-button"
                onClick={() => navigate("/student/courses")}
              >
                Explore Courses
                <ArrowRight size={17} />
              </button>

            </div>

            <div className="welcome-decoration">
              <GraduationCap size={110} strokeWidth={1.2} />
            </div>

          </motion.section>

          {/* Dashboard Toolbar */}
          <div className="student-dashboard-toolbar">

            <div>
              <h2>Your Overview</h2>
              <p>
                Track your learning progress and achievements.
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={fetchDashboard}
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>

          {/* Error Message */}
          {error && (
            <div className="dashboard-error">
              {error}
              <button onClick={fetchDashboard}>
                Try Again
              </button>
            </div>
          )}

          {/* Statistics Cards */}
          <section className="stats-grid student-stats-grid">

            {stats.map((item, index) => (
              <motion.div
                className="stat-card student-stat-card"
                key={item.title}
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.1,
                }}
                whileHover={{
                  y: -7,
                  transition: { duration: 0.2 },
                }}
              >

                <div className={`student-stat-icon ${item.color}`}>
                  {item.icon}
                </div>

                <div className="stat-info">
                  <p>{item.title}</p>
                  <h2>{item.value}</h2>
                  <span className="stat-caption">
                    {item.caption}
                  </span>
                </div>

              </motion.div>
            ))}

          </section>

          {/* Continue Learning */}
          <section className="student-content-section">

            <div className="student-section-header">

              <div>
                <h2>Continue Learning</h2>
                <p>Pick up where you left off.</p>
              </div>

              <button
                className="student-view-all"
                onClick={() => navigate("/student/courses")}
              >
                Explore More
                <ArrowRight size={16} />
              </button>

            </div>

            {courses.length === 0 ? (

              <div className="student-empty-state">
                <BookOpen size={42} />

                <h3>No courses enrolled yet</h3>

                <p>
                  Discover courses and start your learning journey.
                </p>

                <button
                  className="welcome-button"
                  onClick={() => navigate("/student/courses")}
                >
                  Browse Courses
                  <ArrowRight size={16} />
                </button>
              </div>

            ) : (

              <div className="student-course-grid">

                {courses.map((enrollment, index) => {

                  const course =
                    enrollment.courseId ||
                    enrollment.course ||
                    {};

                  const progress = Math.min(
                    100,
                    Math.max(
                      0,
                      Number(enrollment.progress) || 0
                    )
                  );

                  return (
                    <motion.article
                      className="student-course-card"
                      key={enrollment._id}
                      initial={{ opacity: 0, y: 25 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.45,
                        delay: index * 0.1,
                      }}
                      whileHover={{
                        y: -6,
                        transition: { duration: 0.2 },
                      }}
                    >

                      {course.thumbnail ? (

                        <img
                          src={course.thumbnail}
                          alt={course.title || "Course thumbnail"}
                          className="student-course-image"
                        />

                      ) : (

                        <div className="student-course-placeholder">
                          <GraduationCap size={48} />
                        </div>

                      )}

                      <div className="student-course-content">

                        <span className="student-course-category">
                          LEARNING COURSE
                        </span>

                        <h3>
                          {course.title || "Course"}
                        </h3>

                        <p className="student-course-description">
                          {course.description ||
                            "Continue learning and improve your skills."}
                        </p>

                        <div className="student-progress-heading">
                          <span>Your Progress</span>
                          <strong>{progress}%</strong>
                        </div>

                        <div className="student-progress-track">

                          <motion.div
                            className="student-progress-fill"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{
                              duration: 1,
                              delay: 0.4 + index * 0.1,
                              ease: "easeOut",
                            }}
                          />

                        </div>

                        <div className="student-course-footer">

                          <span>
                            {enrollment.status === "completed" ? (
                              <>
                                <CheckCircle size={15} />
                                Completed
                              </>
                            ) : (
                              <>
                                <Clock size={15} />
                                In Progress
                              </>
                            )}
                          </span>

                        </div>

                      </div>

                    </motion.article>
                  );

                })}

              </div>

            )}

          </section>

          {/* Test History */}
          <section className="student-content-section">

            <div className="student-section-header">

              <div>
                <h2>My Test History</h2>
                <p>Review your recent test performance.</p>
              </div>

            </div>

            {results.length === 0 ? (

              <div className="student-empty-state student-empty-compact">

                <ClipboardList size={38} />

                <h3>No test attempts yet</h3>

                <p>
                  Your completed tests and scores will appear here.
                </p>

              </div>

            ) : (

              <div className="table-wrapper">

                <table>

                  <thead>
                    <tr>
                      <th>Test</th>
                      <th>Score</th>
                      <th>Total Marks</th>
                      <th>Percentage</th>
                      <th>Submitted On</th>
                    </tr>
                  </thead>

                  <tbody>

                    {results.map((attempt) => {

                      const percentage =
                        attempt.totalMarks > 0
                          ? Math.round(
                              (attempt.score / attempt.totalMarks) * 100
                            )
                          : 0;

                      return (
                        <tr key={attempt._id}>

                          <td>
                            {attempt.testId?.title ||
                              attempt.test?.title ||
                              "Test"}
                          </td>

                          <td>{attempt.score}</td>

                          <td>{attempt.totalMarks}</td>

                          <td>
                            <span
                              className={
                                percentage >= 50
                                  ? "student-score-badge"
                                  : "student-score-badge student-score-low"
                              }
                            >
                              {percentage}%
                            </span>
                          </td>

                          <td>
                            {attempt.submittedAt
                              ? new Date(
                                  attempt.submittedAt
                                ).toLocaleDateString()
                              : "-"}
                          </td>

                        </tr>
                      );

                    })}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        </div>

      </main>

    </div>
  );
};

export default StudentDashboard;
