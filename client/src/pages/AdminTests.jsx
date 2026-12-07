
import { useEffect, useState } from "react";
import {
  ClipboardList,
  Plus,
  Trash2,
  RefreshCw,
} from "lucide-react";

import api from "../api/axios";
import "../styles/Dashboard.css";

const createEmptyQuestion = () => ({
  questionText: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  marks: 1,
});

const initialForm = {
  title: "",
  description: "",
  courseId: "",
  duration: 30,
  status: "active",
  questions: [createEmptyQuestion()],
};

const AdminTests = () => {
  const [courses, setCourses] = useState([]);
  const [tests, setTests] = useState([]);
  const [formData, setFormData] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // =====================================
  // FETCH COURSES AND TESTS
  // =====================================

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [courseResponse, testResponse] =
        await Promise.all([
          api.get("/courses"),
          api.get("/tests"),
        ]);

      setCourses(courseResponse.data.courses || []);
      setTests(testResponse.data.tests || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load courses and tests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // =====================================
  // HANDLE BASIC INPUTS
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================
  // ADD QUESTION
  // =====================================

  const addQuestion = () => {
    setFormData((previous) => ({
      ...previous,
      questions: [
        ...previous.questions,
        createEmptyQuestion(),
      ],
    }));
  };

  // =====================================
  // REMOVE QUESTION
  // =====================================

  const removeQuestion = (index) => {
    setFormData((previous) => ({
      ...previous,
      questions: previous.questions.filter(
        (_, questionIndex) => questionIndex !== index
      ),
    }));
  };

  // =====================================
  // UPDATE QUESTION TEXT
  // =====================================

  const updateQuestionText = (index, value) => {
    setFormData((previous) => ({
      ...previous,
      questions: previous.questions.map(
        (question, questionIndex) =>
          questionIndex === index
            ? { ...question, questionText: value }
            : question
      ),
    }));
  };

  // =====================================
  // UPDATE OPTION
  // =====================================

  const updateOption = (
    questionIndex,
    optionIndex,
    value
  ) => {
    setFormData((previous) => ({
      ...previous,
      questions: previous.questions.map(
        (question, index) =>
          index === questionIndex
            ? {
                ...question,
                options: question.options.map(
                  (option, index) =>
                    index === optionIndex ? value : option
                ),
              }
            : question
      ),
    }));
  };

  // =====================================
  // UPDATE CORRECT ANSWER
  // =====================================

  const updateCorrectAnswer = (questionIndex, value) => {
    setFormData((previous) => ({
      ...previous,
      questions: previous.questions.map(
        (question, index) =>
          index === questionIndex
            ? {
                ...question,
                correctAnswer: Number(value),
              }
            : question
      ),
    }));
  };

  // =====================================
  // UPDATE QUESTION MARKS
  // =====================================

  const updateMarks = (questionIndex, value) => {
    setFormData((previous) => ({
      ...previous,
      questions: previous.questions.map(
        (question, index) =>
          index === questionIndex
            ? {
                ...question,
                marks: Number(value),
              }
            : question
      ),
    }));
  };

  // =====================================
  // CREATE TEST
  // =====================================

  const handleCreateTest = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    // Validate questions
    for (let i = 0; i < formData.questions.length; i++) {
      const question = formData.questions[i];

      if (!question.questionText.trim()) {
        setError(`Please enter Question ${i + 1}.`);
        return;
      }

      if (question.options.some((option) => !option.trim())) {
        setError(
          `Please fill all four options for Question ${i + 1}.`
        );
        return;
      }

      if (question.marks < 1) {
        setError(
          `Question ${i + 1} must have at least 1 mark.`
        );
        return;
      }
    }

    if (formData.questions.length === 0) {
      setError("Please add at least one question.");
      return;
    }

    try {
      setCreating(true);

      const payload = {
        ...formData,
        duration: Number(formData.duration),
        questions: formData.questions.map((question) => ({
          ...question,
          marks: Number(question.marks),
          correctAnswer: Number(question.correctAnswer),
        })),
      };

      const response = await api.post("/tests", payload);

      setMessage(
        response.data.message || "Test created successfully!"
      );

      setFormData(initialForm);

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create test."
      );
    } finally {
      setCreating(false);
    }
  };

  // =====================================
  // ACTIVATE / DEACTIVATE TEST
  // =====================================

  const handleToggleStatus = async (test) => {
    const updatedStatus =
      test.status === "active" ? "inactive" : "active";

    try {
      setError("");
      setMessage("");

      await api.put(`/tests/${test._id}`, {
        title: test.title,
        description: test.description,
        courseId: test.courseId?._id || test.courseId,
        duration: test.duration,
        questions: test.questions,
        status: updatedStatus,
      });

      setMessage(`Test ${updatedStatus} successfully!`);

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update test status."
      );
    }
  };

  // =====================================
  // RENDER PAGE
  // =====================================

  return (
    <div className="dashboard-container">

      {/* HEADER */}

      <header className="dashboard-header">
        <div>
          <h1>Test Management</h1>
          <p>Create and manage course assessments.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchData}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {message && (
        <p className="success-message">{message}</p>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {/* CREATE TEST FORM */}

      <section className="dashboard-section">

        <h2>
          <Plus size={20} />
          Create New Test
        </h2>

        <form
          className="test-form"
          onSubmit={handleCreateTest}
        >

          <div className="test-form-grid">

            <div className="course-form-group">
              <label>Test Title</label>

              <input
                type="text"
                name="title"
                placeholder="Enter test title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="course-form-group">
              <label>Select Course</label>

              <select
                name="courseId"
                value={formData.courseId}
                onChange={handleChange}
                required
              >
                <option value="">Select a course</option>

                {courses
                  .filter((course) => course.status === "active")
                  .map((course) => (
                    <option
                      key={course._id}
                      value={course._id}
                    >
                      {course.title}
                    </option>
                  ))}
              </select>
            </div>

            <div className="course-form-group">
              <label>Duration (Minutes)</label>

              <input
                type="number"
                name="duration"
                min="1"
                value={formData.duration}
                onChange={handleChange}
                required
              />
            </div>

            <div className="course-form-group">
              <label>Test Status</label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

          </div>

          <div className="course-form-group test-description">
            <label>Test Description</label>

            <textarea
              name="description"
              placeholder="Enter test description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              required
            />
          </div>

          {/* QUESTIONS */}

          <div className="questions-header">
            <h2>Questions ({formData.questions.length})</h2>

            <button
              type="button"
              className="add-question-button"
              onClick={addQuestion}
            >
              <Plus size={16} />
              Add Question
            </button>
          </div>

          {formData.questions.map((question, questionIndex) => (

            <div
              className="question-card"
              key={questionIndex}
            >

              <div className="question-card-header">

                <h3>Question {questionIndex + 1}</h3>

                {formData.questions.length > 1 && (
                  <button
                    type="button"
                    className="delete-course-button"
                    onClick={() => removeQuestion(questionIndex)}
                    title="Remove question"
                  >
                    <Trash2 size={16} />
                  </button>
                )}

              </div>

              <div className="course-form-group">
                <label>Question Text</label>

                <textarea
                  placeholder="Enter your question"
                  value={question.questionText}
                  onChange={(e) =>
                    updateQuestionText(
                      questionIndex,
                      e.target.value
                    )
                  }
                  rows="2"
                  required
                />
              </div>

              <div className="options-grid">

                {question.options.map((option, optionIndex) => (

                  <div
                    className="course-form-group"
                    key={optionIndex}
                  >

                    <label>
                      Option {String.fromCharCode(65 + optionIndex)}
                    </label>

                    <input
                      type="text"
                      placeholder={`Enter option ${String.fromCharCode(65 + optionIndex)}`}
                      value={option}
                      onChange={(e) =>
                        updateOption(
                          questionIndex,
                          optionIndex,
                          e.target.value
                        )
                      }
                      required
                    />

                  </div>

                ))}

              </div>

              <div className="question-settings">

                <div className="course-form-group">
                  <label>Correct Answer</label>

                  <select
                    value={question.correctAnswer}
                    onChange={(e) =>
                      updateCorrectAnswer(
                        questionIndex,
                        e.target.value
                      )
                    }
                  >
                    {question.options.map((_, index) => (
                      <option
                        key={index}
                        value={index}
                      >
                        Option {String.fromCharCode(65 + index)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="course-form-group">
                  <label>Marks</label>

                  <input
                    type="number"
                    min="1"
                    value={question.marks}
                    onChange={(e) =>
                      updateMarks(
                        questionIndex,
                        e.target.value
                      )
                    }
                    required
                  />
                </div>

              </div>

            </div>

          ))}

          <button
            type="submit"
            className="create-course-button"
            disabled={creating || loading}
          >
            <Plus size={17} />
            {creating ? "Creating Test..." : "Create Test"}
          </button>

        </form>
      </section>

      {/* EXISTING TESTS */}

      <section className="dashboard-section">

        <h2>
          <ClipboardList size={20} />
          All Tests ({tests.length})
        </h2>

        {loading ? (
          <p>Loading tests...</p>
        ) : tests.length === 0 ? (
          <p>No tests created yet.</p>
        ) : (

          <div className="table-wrapper">

            <table>
              <thead>
                <tr>
                  <th>Test Title</th>
                  <th>Course</th>
                  <th>Questions</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {tests.map((test) => {

                  const course =
                    test.courseId || test.course || {};

                  return (
                    <tr key={test._id}>

                      <td>{test.title}</td>

                      <td>
                        {course.title || "Course"}
                      </td>

                      <td>
                        {test.questions?.length || 0}
                      </td>

                      <td>{test.duration} minutes</td>

                      <td>
                        <span
                          className={`course-status ${test.status}`}
                        >
                          {test.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="toggle-course-button"
                          onClick={() =>
                            handleToggleStatus(test)
                          }
                        >
                          {test.status === "active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>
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
  );
};

export default AdminTests;
