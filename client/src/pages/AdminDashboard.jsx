
import { useEffect, useState } from "react";
import {
  Users,
  BookOpen,
  GraduationCap,
  ClipboardList,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import "../styles/Dashboard.css";

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard/admin");
      setDashboard(response.data.dashboard);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <p className="dashboard-error">{error}</p>
        <button className="refresh-button" onClick={fetchDashboard}>
          Try Again
        </button>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Students",
      value: dashboard.totalStudents,
      icon: <Users />,
    },
    {
      title: "Total Courses",
      value: dashboard.totalCourses,
      icon: <BookOpen />,
    },
    {
      title: "Active Courses",
      value: dashboard.activeCourses,
      icon: <GraduationCap />,
    },
    {
      title: "Total Tests",
      value: dashboard.totalTests,
      icon: <ClipboardList />,
    },
    {
      title: "Test Attempts",
      value: dashboard.totalAttempts,
      icon: <ClipboardList />,
    },
  ];

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome, {user?.name || "Admin"}</p>
        </div>

        <div className="dashboard-actions">
          <button
            onClick={() => navigate("/admin/tests")}
            className="refresh-button"
          >
            <ClipboardList size={17} />
            Manage Tests
          </button>

          <button
            onClick={() => navigate("/admin/courses")}
            className="refresh-button"
          >
            <BookOpen size={17} />
            Manage Courses
          </button>

          <button
            className="refresh-button"
            onClick={fetchDashboard}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </header>

      
<section className="stats-grid">
  {stats.map((item, index) => (
    <motion.div
      className="stat-card"
      key={item.title}
      initial={{ opacity: 0, y: 35, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay: index * 0.12,
        ease: "easeOut",
      }}
      whileHover={{
        y: -8,
        scale: 1.025,
        transition: { duration: 0.2 },
      }}
    >
      <div className={`stat-icon stat-icon-${index + 1}`}>
        {item.icon}
      </div>

      <div className="stat-info">
        <p>{item.title}</p>

        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 + index * 0.12 }}
        >
          {item.value}
        </motion.h2>

        <span className="stat-caption">
          Platform overview
        </span>
      </div>
    </motion.div>
  ))}
</section>


      <motion.section
  className="dashboard-section"
  initial={{ opacity: 0, y: 25 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5, delay: 0.3 }}
>
        <h2>Recent Enrollments</h2>

        {dashboard.recentEnrollments.length === 0 ? (
          <p className="empty-message">No enrollments yet.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Course</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {dashboard.recentEnrollments.map((item) => (
                  <tr key={item._id}>
                    <td>{item.studentId?.name || "Unknown"}</td>
                    <td>{item.studentId?.email || "-"}</td>
                    <td>{item.courseId?.title || "Course unavailable"}</td>
                    <td>
                      <span className="status-badge">
                        {item.status}
                      </span>
                    </td>
                    <td>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
     </motion.section>

      <motion.section
  className="dashboard-section"
  initial={{ opacity: 0, y: 25 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5, delay: 0.5 }}
>
        <h2>Recent Test Submissions</h2>

        {dashboard.recentSubmissions.length === 0 ? (
          <p className="empty-message">No test submissions yet.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Test</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Submitted Date</th>
                </tr>
              </thead>

              <tbody>
                {dashboard.recentSubmissions.map((item) => (
                  <tr key={item._id}>
                    <td>{item.studentId?.name || "Unknown"}</td>
                    <td>{item.testId?.title || "Test unavailable"}</td>
                    <td>{item.score} / {item.totalMarks}</td>
                    <td>
                      {item.totalMarks > 0
                        ? `${((item.score / item.totalMarks) * 100).toFixed(0)}%`
                        : "N/A"}
                    </td>
                    <td>
                      {new Date(item.submittedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.section>

    </div>
  );
}

export default AdminDashboard;
