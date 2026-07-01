import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const location = useLocation();
  const { role, isSupplier, isAdmin, isUser } = useAuth();
  const [pendingAlerts, setPendingAlerts] = useState(0);
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    if (isAdmin) {
      axios.get("http://localhost:5000/api/alerts/count")
        .then((res) => setPendingAlerts(res.data.count))
        .catch(() => {});
    }
  }, [isAdmin]);

  // Apply theme class to body on load and change
  useEffect(() => {
    if (isDark) {
      document.body.classList.add("dark-theme");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.remove("dark-theme");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="no-print" style={sidebarStyle}>
      <div style={logoSection}>
        <div style={logoIcon}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m7.5 4.27 9 5.15" />
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            <path d="m3.3 7 8.7 5 8.7-5" />
            <path d="M12 22V12" />
          </svg>
        </div>
        <h2 style={logoText}>Inventory</h2>
      </div>

      <nav style={{ flex: 1 }}>
        <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
          {isSupplier ? (
            /* Supplier sees only the Low Stock monitor */
            <li>
              <Link to="/low-stock" style={isActive("/low-stock") ? activeLinkStyle : linkStyle}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" x2="12" y1="9" y2="13" />
                  <line x1="12" x2="12.01" y1="17" y2="17" />
                </svg>
                <span>Low Stock Monitor</span>
              </Link>
            </li>
          ) : isUser ? (
            /* User sees their own dashboard and feedback */
            <>
              <li>
                <Link to="/user-dashboard" style={isActive("/user-dashboard") ? activeLinkStyle : linkStyle}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="7" height="9" x="3" y="3" rx="1" />
                    <rect width="7" height="5" x="14" y="3" rx="1" />
                    <rect width="7" height="9" x="14" y="12" rx="1" />
                    <rect width="7" height="5" x="3" y="16" rx="1" />
                  </svg>
                  <span>My Dashboard</span>
                </Link>
              </li>
              <li>
                <Link to="/feedback" style={isActive("/feedback") ? activeLinkStyle : linkStyle}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  <span>Feedback</span>
                </Link>
              </li>
            </>
          ) : (
            /* Admin / Staff see all pages */
            <>
              <li>
                <Link to="/dashboard" style={isActive("/dashboard") ? activeLinkStyle : linkStyle}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="7" height="9" x="3" y="3" rx="1" />
                    <rect width="7" height="5" x="14" y="3" rx="1" />
                    <rect width="7" height="9" x="14" y="12" rx="1" />
                    <rect width="7" height="5" x="3" y="16" rx="1" />
                  </svg>
                  <span>Dashboard</span>
                </Link>
              </li>
              <li>
                <Link to="/products" style={isActive("/products") ? activeLinkStyle : linkStyle}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                    <path d="M2 10h20" />
                  </svg>
                  <span>Products</span>
                </Link>
              </li>
              <li>
                <Link to="/orders" style={isActive("/orders") ? activeLinkStyle : linkStyle}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="8" cy="21" r="1" />
                    <circle cx="19" cy="21" r="1" />
                    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                  </svg>
                  <span>Orders</span>
                </Link>
              </li>
              <li>
                <Link to="/suppliers" style={isActive("/suppliers") ? activeLinkStyle : linkStyle}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <span>Suppliers</span>
                </Link>
              </li>
              <li>
                <Link to="/feedback" style={isActive("/feedback") ? activeLinkStyle : linkStyle}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  <span>Feedback</span>
                </Link>
              </li>
              {isAdmin && (
                <li>
                  <Link to="/alerts" style={isActive("/alerts") ? activeLinkStyle : linkStyle}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                      <line x1="12" x2="12" y1="9" y2="13" />
                      <line x1="12" x2="12.01" y1="17" y2="17" />
                    </svg>
                    <span>Alerts</span>
                    {pendingAlerts > 0 && (
                      <span style={alertBadge}>{pendingAlerts}</span>
                    )}
                  </Link>
                </li>
              )}
            </>
          )}
        </ul>
      </nav>

      {/* Profile & Controls */}
      <div style={footerSection}>
        {/* Theme Toggle Button */}
        <button 
          onClick={() => setIsDark(!isDark)} 
          style={themeButtonStyle}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? (
            <span style={toggleTextWrapper}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
              </svg>
              Light Mode
            </span>
          ) : (
            <span style={toggleTextWrapper}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
              Dark Mode
            </span>
          )}
        </button>

        {/* Profile Card */}
        <div style={profileCard}>
          <div style={avatarStyle}>
            {role ? role[0].toUpperCase() : "A"}
          </div>
          <div style={profileDetails}>
            <p style={profileName}>{role || "Admin"}</p>
            <p style={profileRole}>Role: {role || "Administrator"}</p>
          </div>
        </div>

        {/* Logout */}
        <button onClick={handleLogout} style={logoutButton}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" x2="9" y1="12" y2="12" />
          </svg>
          Logout
        </button>
      </div>
    </aside>
  );
}

// Styling (Modern, Clean, Responsive Variables)
const sidebarStyle = {
  width: 260,
  backgroundColor: "var(--bg-sidebar)",
  color: "var(--text-on-dark)",
  padding: "24px 18px",
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  borderRight: "1px solid rgba(255,255,255,0.05)",
  transition: "all 0.3s ease",
};

const logoSection = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  marginBottom: 36,
  paddingLeft: 6,
};

const logoIcon = {
  width: 38,
  height: 38,
  borderRadius: 10,
  background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  color: "white",
  boxShadow: "0 4px 12px rgba(99, 102, 241, 0.3)",
};

const logoText = {
  fontSize: 20,
  fontWeight: 800,
  letterSpacing: "0.5px",
  margin: 0,
  background: "linear-gradient(to right, #ffffff, #c7d2fe)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
};

const linkStyle = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "12px 16px",
  color: "#94a3b8",
  textDecoration: "none",
  borderRadius: 12,
  fontSize: 14,
  fontWeight: 500,
  transition: "all 0.2s ease",
};

const activeLinkStyle = {
  ...linkStyle,
  color: "white",
  background: "linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(99, 102, 241, 0.05) 100%)",
  borderLeft: "3px solid #6366f1",
  paddingLeft: 13,
  fontWeight: 600,
};

const footerSection = {
  display: "flex",
  flexDirection: "column",
  gap: 14,
  paddingTop: 20,
  borderTop: "1px solid rgba(255, 255, 255, 0.08)",
};

const themeButtonStyle = {
  width: "100%",
  padding: "10px 14px",
  background: "rgba(255, 255, 255, 0.05)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  borderRadius: 10,
  color: "#cbd5e1",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 500,
  textAlign: "left",
  transition: "all 0.2s ease",
};

const toggleTextWrapper = {
  display: "flex",
  alignItems: "center",
  gap: 8,
};

const profileCard = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "10px 8px",
};

const avatarStyle = {
  width: 38,
  height: 38,
  borderRadius: "50%",
  backgroundColor: "#6366f1",
  color: "white",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  fontWeight: 700,
  fontSize: 15,
  boxShadow: "0 2px 8px rgba(99, 102, 241, 0.2)",
};

const profileDetails = {
  display: "flex",
  flexDirection: "column",
};

const profileName = {
  margin: 0,
  fontSize: 14,
  fontWeight: 600,
  color: "white",
};

const profileRole = {
  margin: 0,
  fontSize: 11,
  color: "#94a3b8",
};

const logoutButton = {
  width: "100%",
  padding: "10px 14px",
  background: "transparent",
  border: "1px solid rgba(239, 68, 68, 0.3)",
  borderRadius: 10,
  color: "#ef4444",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  transition: "all 0.2s ease",
};

const alertBadge = {
  marginLeft: "auto",
  background: "#ef4444",
  color: "white",
  borderRadius: "999px",
  fontSize: 11,
  fontWeight: 700,
  padding: "2px 7px",
  minWidth: 18,
  textAlign: "center",
};

export default Sidebar;
