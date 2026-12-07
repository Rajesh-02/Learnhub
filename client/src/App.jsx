
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";

import AdminDashboard from "./pages/AdminDashboard";
import AdminCourses from "./pages/AdminCourses";
import AdminTests from "./pages/AdminTests";

import StudentDashboard from "./pages/StudentDashboard";
import StudentCourses from "./pages/StudentCourses";

import StudentTests from "./pages/StudentTests";
import StudentTakeTest from "./pages/StudentTakeTest";

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        color: "#7652f6",
        fontWeight: 600
      }}>
        Loading LearnHub...
      </div>
    );
  }

  return (
    <Routes>
      {/* Default Route */}
      <Route
        path="/"
        element={
          <Navigate
            to={
              user
                ? user.role === "admin"
                  ? "/admin/dashboard"
                  : "/student/dashboard"
                : "/login"
            }
            replace
          />
        }
      />

      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/courses" element={<AdminCourses />} />
          <Route path="/admin/tests" element={<AdminTests />} />
        </Route>
      </Route>

      {/* Student Routes */}
      
{/* Student Routes */}
<Route element={<ProtectedRoute allowedRoles={["student"]} />}>
  <Route path="/student/dashboard" element={<StudentDashboard />} />
  <Route path="/student/courses" element={<StudentCourses />} />
  <Route path="/student/tests" element={<StudentTests />} />
  <Route path="/student/tests/:id" element={<StudentTakeTest />} />
</Route>


      {/* 404 */}
      <Route
        path="*"
        element={
          <div style={{ padding: "50px", textAlign: "center" }}>
            <h1>404 - Page Not Found</h1>
          </div>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
