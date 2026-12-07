
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  BookOpen,
  PlayCircle,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/Auth.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const user = await login(
        formData.email,
        formData.password
      );

      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/student/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell">

        {/* Left Branding Section */}
        <section className="login-brand-panel">

          <div className="login-brand">
            <div className="login-brand-icon">
              <GraduationCap size={30} />
            </div>
            <span>LearnHub</span>
          </div>

          <div className="login-brand-content">
            <span className="login-brand-label">
              <Sparkles size={15} />
              YOUR LEARNING JOURNEY STARTS HERE
            </span>

            <h1>
              Learn new skills.
              <br />
              <span>Build your future.</span>
            </h1>

            <p>
              Discover courses, test your knowledge, and
              track your progress — all in one place.
            </p>

            <div className="login-feature-list">
              <div>
                <CheckCircle2 size={19} />
                <span>Learn at your own pace</span>
              </div>

              <div>
                <CheckCircle2 size={19} />
                <span>Track your learning progress</span>
              </div>

              <div>
                <CheckCircle2 size={19} />
                <span>Test your knowledge and grow</span>
              </div>
            </div>
          </div>

          {/* Decorative Learning Card */}
          <div className="login-visual-card">
            <div className="login-visual-top">
              <div className="login-visual-icon">
                <BookOpen size={23} />
              </div>

              <span>YOUR NEXT CHAPTER</span>
            </div>

            <h3>Every expert was once a beginner.</h3>

            <div className="login-visual-bottom">
              <div className="login-play-icon">
                <PlayCircle size={21} />
              </div>

              <div>
                <strong>Keep learning</strong>
                <span>Small steps. Big achievements.</span>
              </div>
            </div>
          </div>

          <div className="login-brand-footer">
            © 2026 LearnHub. Learn without limits.
          </div>
        </section>

        {/* Right Login Section */}
        <section className="login-form-panel">

          <div className="login-form-top">
            <span>Welcome to LearnHub</span>

            <div className="login-secure-label">
              <ShieldCheck size={16} />
              Secure Login
            </div>
          </div>

          <div className="login-form-content">

            <div className="login-heading">
              <div className="login-heading-icon">
                <GraduationCap size={27} />
              </div>

              <h2>Welcome back!</h2>

              <p>
                Enter your credentials to access your account.
              </p>
            </div>

            {error && (
              <div className="login-error-message">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="login-field">
                <label htmlFor="email">
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="login-field">
                <div className="login-password-label">
                  <label htmlFor="password">
                    Password
                  </label>
                </div>

                <div className="login-password-input">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-submit-button"
                disabled={loading}
              >
                {loading ? (
                  "Signing in..."
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

            </form>

            <div className="login-divider">
              <span>NEW TO LEARNHUB?</span>
            </div>

            <p className="login-register-text">
              Don't have an account?{" "}
              <Link to="/register">
                Create an account
              </Link>
            </p>

            <div className="login-security-note">
              <ShieldCheck size={17} />
              <span>
                Your account and learning data are protected.
              </span>
            </div>

          </div>

          <div className="login-form-footer">
            Designed for learners. Built for growth.
          </div>

        </section>
      </div>
    </div>
  );
}

export default Login;
