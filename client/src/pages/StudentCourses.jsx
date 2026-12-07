
import { useEffect, useMemo, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import {
  BookOpen,
  CheckCircle,
  GraduationCap,
  Search,
  RefreshCw,
  ArrowRight,
  Sparkles,
  Home,
  ClipboardList,
  LogOut,
} from "lucide-react";
import { motion } from "framer-motion";

import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import "../styles/Dashboard.css";

const StudentCourses = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [courses, setCourses] = useState([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch courses and enrollments
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const [courseResponse, enrollmentResponse] = await Promise.all([
        api.get("/courses"),
        api.get("/enrollments/my-courses"),
      ]);

      const availableCourses = courseResponse.data.courses || [];
      const enrollments = enrollmentResponse.data.enrollments || [];

      setCourses(availableCourses);

      setEnrolledCourseIds(
        enrollments
          .map((item) => {
            const course = item.courseId || item.course;
            return course?._id || course;
          })
          .filter(Boolean)
          .map(String)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Enroll in course
  const handleEnroll = async (courseId) => {
    try {
      setEnrollingId(courseId);
      setMessage("");
      setError("");

      const response = await api.post(`/enrollments/${courseId}`);

      setEnrolledCourseIds((previous) => [
        ...previous,
        String(courseId),
      ]);

      setMessage(response.data.message || "Successfully enrolled!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Enrollment failed."
      );
    } finally {
      setEnrollingId(null);
    }
  };

  // Search courses
  const filteredCourses = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return courses;

    return courses.filter((course) =>
      `${course.title || ""} ${course.description || ""}`
        .toLowerCase()
        .includes(search)
    );
  }, [courses, searchTerm]);

  const enrolledCount = enrolledCourseIds.length;

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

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

        <div className="student-sidebar-label">
          LEARNING MENU
        </div>

        {/* Navigation */}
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

        {/* User Profile and Logout */}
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
          MAIN COURSE CONTENT
      ========================== */}

      <main className="student-main-content">

        <div className="dashboard-container marketplace-page">

          {loading ? (

            <div className="dashboard-loading">
              Loading your courses...
            </div>

          ) : (

            <>

              {/* Marketplace Hero */}
              <motion.section
                className="marketplace-hero"
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >

                <div className="marketplace-hero-content">

                  <span className="marketplace-eyebrow">
                    <Sparkles size={14} />
                    LEARN SOMETHING NEW
                  </span>

                  <h1>Discover your next skill.</h1>

                  <p>
                    Explore our courses, expand your knowledge, and take
                    the next step in your learning journey.
                  </p>

                  <div className="marketplace-hero-stats">

                    <div>
                      <strong>{courses.length}</strong>
                      <span>Available Courses</span>
                    </div>

                    <div>
                      <strong>{enrolledCount}</strong>
                      <span>My Enrollments</span>
                    </div>

                  </div>

                </div>

                <div className="marketplace-hero-art">
                  <GraduationCap size={115} strokeWidth={1.3} />
                </div>

              </motion.section>

              {/* Page Heading */}
              <div className="marketplace-heading">

                <div>
                  <h2>Explore Courses</h2>
                  <p>
                    Find the right course and start learning today.
                  </p>
                </div>

                <button
                  className="refresh-button"
                  onClick={fetchCourses}
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>

              </div>

              {/* Search */}
              <div className="marketplace-search">

                <Search size={20} />

                <input
                  type="text"
                  placeholder="Search courses by title or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="clear-search-button"
                  >
                    Clear
                  </button>
                )}

              </div>

              {/* Success Message */}
              {message && (
                <motion.div
                  className="marketplace-success"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <CheckCircle size={18} />
                  {message}
                </motion.div>
              )}

              {/* Error Message */}
              {error && (
                <div className="marketplace-error">
                  {error}
                </div>
              )}

              {/* Course Listing Heading */}
              <div className="marketplace-results-heading">

                <h3>
                  {searchTerm ? "Search Results" : "All Courses"}
                </h3>

                <span>
                  {filteredCourses.length} courses found
                </span>

              </div>

              {/* Course Listing */}
              {filteredCourses.length === 0 ? (

                <motion.div
                  className="marketplace-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >

                  <BookOpen size={48} />

                  <h3>
                    {courses.length === 0
                      ? "No courses available yet"
                      : "No matching courses found"}
                  </h3>

                  <p>
                    {courses.length === 0
                      ? "Please check back later for new courses."
                      : "Try searching with a different keyword."}
                  </p>

                  {searchTerm && (
                    <button
                      className="marketplace-clear-button"
                      onClick={() => setSearchTerm("")}
                    >
                      Clear Search
                    </button>
                  )}

                </motion.div>

              ) : (

                <div className="marketplace-course-grid">

                  {filteredCourses.map((course, index) => {

                    const isEnrolled = enrolledCourseIds.includes(
                      String(course._id)
                    );

                    return (
                      <motion.article
                        className="marketplace-course-card"
                        key={course._id}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.45,
                          delay: index * 0.08,
                        }}
                        whileHover={{
                          y: -7,
                          transition: { duration: 0.2 },
                        }}
                      >

                        {/* Course Image */}
                        <div className="marketplace-course-image-wrapper">

                          {course.thumbnail ? (

                            <img
                              src={course.thumbnail}
                              alt={course.title}
                              className="marketplace-course-image"
                            />

                          ) : (

                            <div className="marketplace-course-placeholder">
                              <GraduationCap size={58} />
                            </div>

                          )}

                          <span
                            className={
                              isEnrolled
                                ? "marketplace-course-badge enrolled"
                                : "marketplace-course-badge available"
                            }
                          >
                            {isEnrolled ? "Enrolled" : "Available"}
                          </span>

                        </div>

                        {/* Course Details */}
                        <div className="marketplace-course-content">

                          <span className="marketplace-course-label">
                            LEARNING COURSE
                          </span>

                          <h3>{course.title}</h3>

                          <p>
                            {course.description ||
                              "Explore this course and develop new skills."}
                          </p>

                          <div className="marketplace-course-divider" />

                          {/* Course Footer */}
                          <div className="marketplace-course-footer">

                            <div className="marketplace-course-type">
                              <BookOpen size={16} />
                              <span>Online Course</span>
                            </div>

                            {isEnrolled ? (

                              <button
                                className="marketplace-enrolled-button"
                                disabled
                              >
                                <CheckCircle size={16} />
                                Enrolled
                              </button>

                            ) : (

                              <button
                                className="marketplace-enroll-button"
                                onClick={() => handleEnroll(course._id)}
                                disabled={enrollingId === course._id}
                              >
                                {enrollingId === course._id
                                  ? "Enrolling..."
                                  : "Enroll Now"}

                                <ArrowRight size={16} />
                              </button>

                            )}

                          </div>

                        </div>

                      </motion.article>
                    );

                  })}

                </div>

              )}

              {/* Back to Dashboard */}
              <div className="marketplace-bottom-action">

                <button
                  className="marketplace-back-button"
                  onClick={() => navigate("/student/dashboard")}
                >
                  Back to Dashboard
                </button>

              </div>

            </>

          )}

        </div>

      </main>

    </div>
  );
};

export default StudentCourses;
