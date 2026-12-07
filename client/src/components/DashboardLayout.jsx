
import { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  GraduationCap,
  Bell,
  ChevronRight,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import "../styles/DashboardLayout.css";

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === "admin";

  const adminLinks = [
    { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Courses", path: "/admin/courses", icon: BookOpen },
    { label: "Tests", path: "/admin/tests", icon: ClipboardList },
  ];

  const studentLinks = [
    { label: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },
    { label: "Explore Courses", path: "/student/courses", icon: BookOpen },
  ];

  const links = isAdmin ? adminLinks : studentLinks;

  const currentPage =
    links.find((link) => link.path === location.pathname)?.label || "Dashboard";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const closeMobileMenu = () => setMobileOpen(false);

  return (
    <div className="app-layout">
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="sidebar-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMobileMenu}
          />
        )}
      </AnimatePresence>

      <motion.aside
        className={`app-sidebar ${mobileOpen ? "sidebar-open" : ""}`}
        initial={{ x: -30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.45 }}
      >
        <div className="sidebar-brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>
          <div>
            <h2>LearnHub</h2>
            <span>LEARNING PLATFORM</span>
          </div>
          <button className="mobile-close" onClick={closeMobileMenu}>
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="sidebar-user-info">
            <strong>{user?.name || "User"}</strong>
            <span>{isAdmin ? "Administrator" : "Student"}</span>
          </div>
        </div>

        <div className="sidebar-section-label">MENU</div>

        <nav className="sidebar-navigation">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.path}
                to={link.path}
                end
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} strokeWidth={1.9} />
                <span>{link.label}</span>
                <ChevronRight className="sidebar-chevron" size={16} />
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help-card">
            <div className="help-icon">
              <GraduationCap size={20} />
            </div>
            <strong>Keep learning!</strong>
            <p>Every step takes you closer to your goals.</p>
          </div>

          <button className="sidebar-logout" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>

          <div className="sidebar-footer">
            © 2026 LearnHub
          </div>
        </div>
      </motion.aside>

      <main className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={23} />
            </button>

            <div>
              <div className="breadcrumb">
                <span>LearnHub</span>
                <ChevronRight size={14} />
                <strong>{currentPage}</strong>
              </div>
              <h1 className="topbar-title">{currentPage}</h1>
            </div>
          </div>

          <div className="topbar-right">
            <button className="notification-button" aria-label="Notifications">
              <Bell size={20} />
              <span className="notification-dot" />
            </button>

            <div className="topbar-profile">
              <div className="topbar-avatar">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="topbar-profile-info">
                <strong>{user?.name || "User"}</strong>
                <span>{isAdmin ? "Admin" : "Student"}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="app-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
