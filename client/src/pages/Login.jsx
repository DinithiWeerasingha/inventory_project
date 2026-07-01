import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { loginUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    // VALIDATION
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setError("Invalid email format.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setError("");
      setLoading(true);

      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      // Save user details and token to context
      loginUser(res.data.user, res.data.token);

      // REDIRECT based on role
      if (res.data.user.role === "Supplier") {
        window.location.href = "/low-stock";
      } else if (res.data.user.role === "User") {
        window.location.href = "/user-dashboard";
      } else {
        window.location.href = "/dashboard";
      }
    } catch (err) {
      setError(err.response?.data || "Invalid login credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageWrapper}>
      <div style={bgArt1}></div>
      <div style={bgArt2}></div>
      
      <div style={loginCard}>
        <div style={{ marginBottom: 24, textAlign: "center" }}>
          <h2 style={loginTitle}>Welcome Back</h2>
          <p style={loginSubtitle}>Sign in to manage your inventory</p>
        </div>

        {error && (
          <div style={errorContainer}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" x2="12" y1="8" y2="12" />
              <line x1="12" x2="12.01" y1="16" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} style={formStyle}>
          <div style={inputGroup}>
            <label style={labelStyle}>Email Address</label>
            <input
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
              required
            />
          </div>

          <div style={inputGroup}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              required
            />
          </div>

          <div style={demoCard}>
            <span style={{ fontWeight: 700, color: "#4f46e5" }}>Demo Admin:</span>
            <div style={demoText}>
              <div>Email: <code>admin@gmail.com</code></div>
              <div>Password: <code>admin123</code></div>
            </div>
            <div style={{ borderTop: "1px solid #ddd6fe", marginTop: 10, paddingTop: 10 }}>
              <span style={{ fontWeight: 700, color: "#06b6d4" }}>Demo Supplier:</span>
              <div style={demoText}>
                <div>Email: <code>supplier@gmail.com</code></div>
                <div>Password: <code>supplier123</code></div>
              </div>
            </div>
            <div style={{ borderTop: "1px solid #ddd6fe", marginTop: 10, paddingTop: 10 }}>
              <span style={{ fontWeight: 700, color: "#16a34a" }}>Demo User:</span>
              <div style={demoText}>
                <div>Email: <code>user@gmail.com</code></div>
                <div>Password: <code>user123</code></div>
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} style={submitButton}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

// Background Design
const pageWrapper = {
  height: "100vh",
  width: "100vw",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  background: "linear-gradient(135deg, #f5f3ff 0%, #ede9fe 50%, #ddd6fe 100%)",
  overflow: "hidden",
  position: "relative",
  fontFamily: "'Plus Jakarta Sans', sans-serif",
};

const bgArt1 = {
  position: "absolute",
  width: "500px",
  height: "500px",
  borderRadius: "50%",
  background: "radial-gradient(circle, rgba(139,92,246,0.18) 0%, rgba(139,92,246,0) 70%)",
  top: "-150px",
  left: "-150px",
  zIndex: 1,
};

const bgArt2 = {
  position: "absolute",
  width: "600px",
  height: "600px",
  borderRadius: "50%",
  background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, rgba(99,102,241,0) 70%)",
  bottom: "-200px",
  right: "-150px",
  zIndex: 1,
};

// Login Card
const loginCard = {
  background: "#ffffff",
  border: "1px solid rgba(139,92,246,0.15)",
  padding: "40px",
  width: "420px",
  borderRadius: "24px",
  boxShadow: "0 20px 60px rgba(109,40,217,0.12)",
  zIndex: 2,
  animation: "fadeIn 0.5s ease-out",
};

const logoWrapper = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 12,
  marginBottom: 24,
};

const logoIcon = {
  width: 36,
  height: 36,
  borderRadius: 8,
  background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  color: "white",
  boxShadow: "0 4px 12px rgba(99, 102, 241, 0.3)",
};

const logoText = {
  fontSize: 22,
  fontWeight: 800,
  margin: 0,
  background: "linear-gradient(to right, #ffffff, #c7d2fe)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
};

const loginTitle = {
  fontSize: 24,
  fontWeight: 700,
  color: "#1e1b4b",
  margin: "0 0 6px",
};

const loginSubtitle = {
  fontSize: 14,
  color: "#7c3aed",
  margin: 0,
};

const errorContainer = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  background: "rgba(239, 68, 68, 0.08)",
  border: "1px solid rgba(239, 68, 68, 0.2)",
  padding: "12px 16px",
  borderRadius: "12px",
  color: "#dc2626",
  fontSize: "13px",
  marginBottom: 20,
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 20,
};

const inputGroup = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
};

const labelStyle = {
  fontSize: "13px",
  fontWeight: 600,
  color: "#6d28d9",
};

const inputStyle = {
  width: "100%",
  padding: "14px 16px",
  background: "#f5f3ff",
  border: "1.5px solid #ddd6fe",
  borderRadius: "12px",
  color: "#1e1b4b",
  outline: "none",
  fontSize: "15px",
  transition: "all 0.2s ease",
};

const demoCard = {
  background: "#f5f3ff",
  border: "1px solid #ddd6fe",
  padding: "14px",
  borderRadius: "12px",
  fontSize: "13px",
  color: "#4c1d95",
};

const demoText = {
  marginTop: 6,
  display: "flex",
  flexDirection: "column",
  gap: 4,
};

const submitButton = {
  width: "100%",
  padding: "14px",
  background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
  color: "white",
  border: "none",
  borderRadius: "12px",
  cursor: "pointer",
  fontSize: "16px",
  fontWeight: 700,
  transition: "all 0.2s ease",
  boxShadow: "0 4px 14px rgba(109,40,217,0.35)",
};

export default Login;