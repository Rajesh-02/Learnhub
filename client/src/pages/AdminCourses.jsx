
import { useEffect, useState } from "react";
import {
  BookOpen,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Users,
} from "lucide-react";

import api from "../api/axios";
import "../styles/Dashboard.css";

const initialForm = {
  title: "",
  description: "",
  thumbnail: "",
  status: "active",
};

const AdminCourses = () => {
  // Course states
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Create and edit states
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  // Message states
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Enrolled students states
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);

  // =====================================
  // FETCH ALL COURSES
  // =====================================

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses");

      setCourses(response.data.courses || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // =====================================
  // HANDLE FORM INPUT
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================
  // CREATE OR UPDATE COURSE
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      if (editingId) {
        const response = await api.put(
          `/courses/${editingId}`,
          formData
        );

        setMessage(
          response.data.message ||
            "Course updated successfully!"
        );
      } else {
        const response = await api.post(
          "/courses",
          formData
        );

        setMessage(
          response.data.message ||
            "Course created successfully!"
        );
      }

      setFormData(initialForm);
      setEditingId(null);

      await fetchCourses();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save course."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // EDIT COURSE
  // =====================================

  const handleEdit = (course) => {
    setEditingId(course._id);

    setFormData({
      title: course.title || "",
      description: course.description || "",
      thumbnail: course.thumbnail || "",
      status: course.status || "active",
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================
  // CANCEL EDIT
  // =====================================

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(initialForm);
    setMessage("");
    setError("");
  };

  // =====================================
  // DELETE COURSE
  // =====================================

  const handleDelete = async (courseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this course?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await api.delete(
        `/courses/${courseId}`
      );

      setCourses((previous) =>
        previous.filter(
          (course) => course._id !== courseId
        )
      );

      if (editingId === courseId) {
        handleCancelEdit();
      }

      if (selectedCourse?._id === courseId) {
        setSelectedCourse(null);
        setEnrolledStudents([]);
      }

      setMessage(
        response.data.message ||
          "Course deleted successfully!"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete course."
      );
    }
  };

  // =====================================
  // ACTIVATE / DEACTIVATE COURSE
  // =====================================

  const handleToggleStatus = async (course) => {
    const updatedStatus =
      course.status === "active"
        ? "inactive"
        : "active";

    try {
      setError("");
      setMessage("");

      const response = await api.put(
        `/courses/${course._id}`,
        {
          title: course.title,
          description: course.description,
          thumbnail: course.thumbnail || "",
          status: updatedStatus,
        }
      );

      setCourses((previous) =>
        previous.map((item) =>
          item._id === course._id
            ? { ...item, status: updatedStatus }
            : item
        )
      );

      setMessage(
        response.data.message ||
          `Course ${updatedStatus} successfully!`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update course status."
      );
    }
  };

  // =====================================
  // VIEW ENROLLED STUDENTS
  // =====================================

  const handleViewStudents = async (course) => {
    if (selectedCourse?._id === course._id) {
      setSelectedCourse(null);
      setEnrolledStudents([]);
      return;
    }

    try {
      setSelectedCourse(course);
      setStudentsLoading(true);
      setEnrolledStudents([]);
      setError("");
      setMessage("");

      const response = await api.get(
        `/enrollments/course/${course._id}/students`
      );

      const students =
        response.data.students ||
        response.data.enrollments ||
        [];

      setEnrolledStudents(students);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load enrolled students."
      );

      setSelectedCourse(null);
    } finally {
      setStudentsLoading(false);
    }
  };

  // =====================================
  // RENDER PAGE
  // =====================================

  return (
    <div className="dashboard-container">

      {/* PAGE HEADER */}

      <header className="dashboard-header">
        <div>
          <h1>Course Management</h1>
          <p>
            Create, edit and manage learning courses.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchCourses}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {/* SUCCESS AND ERROR MESSAGES */}

      {message && (
        <p className="success-message">
          {message}
        </p>
      )}

      {error && (
        <p className="error-message">
          {error}
        </p>
      )}

      {/* CREATE / EDIT COURSE FORM */}

      <section className="dashboard-section">

        <h2>
          {editingId ? (
            <Pencil size={20} />
          ) : (
            <Plus size={20} />
          )}

          {editingId
            ? "Edit Course"
            : "Create New Course"}
        </h2>

        <form
          className="course-form"
          onSubmit={handleSubmit}
        >

          <div className="course-form-group">
            <label>Course Title</label>

            <input
              type="text"
              name="title"
              placeholder="Enter course title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="course-form-group">
            <label>Description</label>

            <textarea
              name="description"
              placeholder="Enter course description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
            />
          </div>

          <div className="course-form-group">
            <label>Thumbnail URL (Optional)</label>

            <input
              type="url"
              name="thumbnail"
              placeholder="https://example.com/image.jpg"
              value={formData.thumbnail}
              onChange={handleChange}
            />
          </div>

          <div className="course-form-group">
            <label>Course Status</label>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="active">
                Active
              </option>

              <option value="inactive">
                Inactive
              </option>
            </select>
          </div>

          <div className="course-form-actions">

            <button
              type="submit"
              className="create-course-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Course"
                  : "Create Course"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-edit-button"
                onClick={handleCancelEdit}
              >
                <X size={16} />
                Cancel
              </button>
            )}

          </div>

        </form>
      </section>

      {/* ALL COURSES TABLE */}

      <section className="dashboard-section">

        <h2>
          <BookOpen size={20} />
          All Courses ({courses.length})
        </h2>

        {loading ? (
          <p>Loading courses...</p>
        ) : courses.length === 0 ? (
          <p>No courses created yet.</p>
        ) : (

          <div className="table-wrapper">

            <table>
              <thead>
                <tr>
                  <th>Course Title</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Created On</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {courses.map((course) => (

                  <tr key={course._id}>

                    <td>{course.title}</td>

                    <td>{course.description}</td>

                    <td>
                      <span
                        className={`course-status ${course.status}`}
                      >
                        {course.status}
                      </span>
                    </td>

                    <td>
                      {course.createdAt
                        ? new Date(
                            course.createdAt
                          ).toLocaleDateString()
                        : "-"}
                    </td>

                    <td>
                      <div className="course-action-buttons">

                        {/* EDIT */}

                        <button
                          className="edit-course-button"
                          onClick={() =>
                            handleEdit(course)
                          }
                          title="Edit course"
                        >
                          <Pencil size={16} />
                        </button>

                        {/* ACTIVATE / DEACTIVATE */}

                        <button
                          className="toggle-course-button"
                          onClick={() =>
                            handleToggleStatus(course)
                          }
                        >
                          {course.status === "active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>

                        {/* VIEW STUDENTS */}

                        <button
                          className="view-students-button"
                          onClick={() =>
                            handleViewStudents(course)
                          }
                        >
                          <Users size={16} />
                          Students
                        </button>

                        {/* DELETE */}

                        <button
                          className="delete-course-button"
                          onClick={() =>
                            handleDelete(course._id)
                          }
                          title="Delete course"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}
              </tbody>
            </table>

          </div>

        )}

      </section>

      {/* ENROLLED STUDENTS SECTION */}

      {selectedCourse && (

        <section className="dashboard-section">

          <div className="dashboard-header">
            <div>
              <h2>
                <Users size={20} />
                Enrolled Students
              </h2>

              <p>
                Course: {selectedCourse.title}
              </p>
            </div>

            <button
              className="cancel-edit-button"
              onClick={() => {
                setSelectedCourse(null);
                setEnrolledStudents([]);
              }}
            >
              <X size={16} />
              Close
            </button>
          </div>

          {studentsLoading ? (
            <p>Loading enrolled students...</p>
          ) : enrolledStudents.length === 0 ? (
            <p>
              No students have enrolled in this course yet.
            </p>
          ) : (

            <div className="table-wrapper">

              <table>
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>Progress</th>
                    <th>Status</th>
                    <th>Enrolled On</th>
                  </tr>
                </thead>

                <tbody>
                  {enrolledStudents.map((enrollment) => {

                    const student =
                      enrollment.studentId ||
                      enrollment.student ||
                      {};

                    return (
                      <tr key={enrollment._id}>

                        <td>
                          {student.name || "Unknown"}
                        </td>

                        <td>
                          {student.email || "-"}
                        </td>

                        <td>
                          {enrollment.progress ?? 0}%
                        </td>

                        <td>
                          {enrollment.status || "Enrolled"}
                        </td>

                        <td>
                          {enrollment.createdAt
                            ? new Date(
                                enrollment.createdAt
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

      )}

    </div>
  );
};

export default AdminCourses;
