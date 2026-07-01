import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["Feature Request", "Bug Report", "UX", "Other"];

function Feedback() {
  const { user, isAdmin } = useAuth();

  // ── Shared state ──────────────────────────────────────────
  const [feedbackItems, setFeedbackItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ── Submit form state (User) ───────────────────────────────
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [category, setCategory] = useState("Feature Request");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ── Admin filter state ─────────────────────────────────────
  const [filterCategory, setFilterCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/feedback");
      setFeedbackItems(res.data);
    } catch (err) {
      setError("Failed to fetch feedback.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await axios.post("http://localhost:5000/api/feedback", {
        user: name || user?.name || "Anonymous",
        email: email || user?.email || "",
        category,
        message,
        time: "Just now",
      });
      setFeedbackItems((prev) => [res.data, ...prev]);
      setSubmitted(true);
      setMessage("");
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      alert("Failed to submit feedback.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this feedback?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/feedback/${id}`);
      setFeedbackItems((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      alert("Failed to delete feedback.");
      console.error(err);
    }
  };

  const filteredItems = feedbackItems.filter((f) => {
    const matchCat = filterCategory === "All" || f.category === filterCategory;
    const q = searchTerm.toLowerCase();
    const matchSearch = !q || f.user.toLowerCase().includes(q) || f.message.toLowerCase().includes(q) || f.email.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const badgeColor = (cat) => {
    const map = {
      "Feature Request": { color: "#6366f1", bg: "rgba(99,102,241,0.12)" },
      "Bug Report":      { color: "#ef4444", bg: "rgba(239,68,68,0.12)" },
      "UX":              { color: "#f97316", bg: "rgba(249,115,22,0.12)" },
      "Other":           { color: "#94a3b8", bg: "rgba(148,163,184,0.12)" },
    };
    return map[cat] || map["Other"];
  };

  // ════════════════════════════════════════════════════════════
  // ADMIN VIEW
  // ════════════════════════════════════════════════════════════
  if (isAdmin) {
    return (
      <div style={pageStyle}>
        <main style={{ maxWidth: 1100, margin: "0 auto", width: "100%" }}>

          {/* Header */}
          <div style={headerRow}>
            <div>
              <p style={pageLabel}>Admin Panel</p>
              <h1 style={pageTitle}>Feedback Management</h1>
              <p style={pageSubtitle}>Review and manage all user-submitted feedback.</p>
            </div>
            <div style={summaryRow}>
              <div style={summaryBox}>
                <span style={summaryNum}>{feedbackItems.length}</span>
                <span style={summaryLabel}>Total</span>
              </div>
              {CATEGORIES.map((cat) => {
                const c = badgeColor(cat);
                return (
                  <div key={cat} style={summaryBox}>
                    <span style={{ ...summaryNum, color: c.color }}>
                      {feedbackItems.filter((f) => f.category === cat).length}
                    </span>
                    <span style={summaryLabel}>{cat}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Filters */}
          <div style={filterRow}>
            <input
              type="search"
              placeholder="Search by name, email or message..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={searchInput}
            />
            <div style={tabRow}>
              {["All", ...CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  style={filterCategory === cat ? activeTab : inactiveTab}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Feedback List */}
          {loading ? (
            <div style={centerMsg}><div style={spinner} /><p style={{ color: "#94a3b8", marginTop: 12 }}>Loading...</p></div>
          ) : error ? (
            <div style={errorBox}>{error}</div>
          ) : filteredItems.length === 0 ? (
            <div style={emptyBox}>No feedback found.</div>
          ) : (
            <div style={feedbackGrid}>
              {filteredItems.map((item) => {
                const c = badgeColor(item.category);
                return (
                  <div key={item.id} style={{ ...feedbackCard, borderTop: `3px solid ${c.color}` }}>
                    <div style={cardTopRow}>
                      <span style={{ ...badge, color: c.color, background: c.bg }}>{item.category}</span>
                      <button onClick={() => handleDelete(item.id)} style={deleteBtn} title="Delete">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                    <p style={cardMessage}>"{item.message}"</p>
                    <div style={cardFooter}>
                      <div>
                        <p style={cardUser}>{item.user}</p>
                        <p style={cardEmail}>{item.email}</p>
                      </div>
                      <p style={cardTime}>{item.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════
  // USER VIEW — submit form only
  // ════════════════════════════════════════════════════════════
  return (
    <div style={pageStyle}>
      <main style={{ maxWidth: 600, margin: "0 auto", width: "100%" }}>
        <div style={{ marginBottom: 28 }}>
          <p style={pageLabel}>Feedback Center</p>
          <h1 style={pageTitle}>Share Your Thoughts</h1>
          <p style={pageSubtitle}>Submit bug reports, feature requests, or general feedback to the admin team.</p>
        </div>

        <div style={formCard}>
          {submitted ? (
            <div style={successBox}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <h3 style={{ margin: "12px 0 4px", color: "#22c55e", fontSize: 18 }}>Feedback Submitted!</h3>
              <p style={{ margin: 0, color: "#94a3b8", fontSize: 14 }}>Thank you. The admin team will review your feedback.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={formLayout}>
              <div style={fieldGroup}>
                <label style={labelStyle}>Your Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  style={inputStyle}
                  required
                />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  style={inputStyle}
                  required
                />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  placeholder="Describe your feedback in detail..."
                  style={{ ...inputStyle, resize: "vertical", minHeight: 120 }}
                  required
                />
              </div>
              <button type="submit" disabled={submitting} style={submitBtn}>
                {submitting ? "Submitting..." : "Send Feedback"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

// ── Shared styles ──────────────────────────────────────────────
const pageStyle = {
  padding: "32px",
  minHeight: "100vh",
  fontFamily: "'Plus Jakarta Sans', sans-serif",
};

const pageLabel = {
  margin: 0,
  color: "var(--text-muted)",
  textTransform: "uppercase",
  letterSpacing: "0.12em",
  fontSize: 12,
  fontWeight: 700,
};

const pageTitle = {
  margin: "8px 0 0",
  fontSize: 28,
  fontWeight: 800,
  color: "var(--text-main)",
};

const pageSubtitle = {
  margin: "8px 0 0",
  color: "var(--text-muted)",
  fontSize: 14,
  lineHeight: 1.6,
};

const labelStyle = {
  fontSize: 13,
  fontWeight: 600,
  color: "var(--text-muted)",
};

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 10,
  border: "1px solid var(--input-border)",
  background: "var(--bg-input)",
  color: "var(--text-main)",
  outline: "none",
  fontSize: 14,
};

// ── Admin styles ───────────────────────────────────────────────
const headerRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  flexWrap: "wrap",
  gap: 20,
  marginBottom: 28,
};

const summaryRow = {
  display: "flex",
  gap: 16,
  flexWrap: "wrap",
};

const summaryBox = {
  background: "var(--bg-card)",
  border: "1px solid var(--border-color)",
  borderRadius: 12,
  padding: "12px 20px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 2,
  minWidth: 80,
};

const summaryNum = {
  fontSize: 24,
  fontWeight: 800,
  color: "#eab308",
  lineHeight: 1,
};

const summaryLabel = {
  fontSize: 11,
  color: "#64748b",
  fontWeight: 500,
  textAlign: "center",
};

const filterRow = {
  display: "flex",
  flexDirection: "column",
  gap: 12,
  marginBottom: 24,
};

const searchInput = {
  width: "100%",
  padding: "12px 18px",
  borderRadius: 12,
  border: "1px solid var(--input-border)",
  background: "var(--bg-input)",
  color: "var(--text-main)",
  outline: "none",
  fontSize: 14,
};

const tabRow = {
  display: "flex",
  gap: 8,
  flexWrap: "wrap",
};

const baseTab = {
  padding: "7px 16px",
  borderRadius: 8,
  border: "1px solid transparent",
  cursor: "pointer",
  fontSize: 12,
  fontWeight: 600,
};

const activeTab = {
  ...baseTab,
  background: "rgba(99,102,241,0.15)",
  border: "1px solid rgba(99,102,241,0.3)",
  color: "#818cf8",
};

const inactiveTab = {
  ...baseTab,
  background: "transparent",
  border: "1px solid var(--border-color)",
  color: "var(--text-muted)",
};

const centerMsg = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "60px 0",
};

const spinner = {
  width: 36,
  height: 36,
  border: "3px solid rgba(99,102,241,0.2)",
  borderTop: "3px solid #6366f1",
  borderRadius: "50%",
  animation: "spin 0.8s linear infinite",
};

const errorBox = {
  textAlign: "center",
  padding: 30,
  color: "var(--danger)",
};

const emptyBox = {
  textAlign: "center",
  padding: 40,
  color: "var(--text-muted)",
  fontSize: 14,
};

const feedbackGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
  gap: 18,
};

const feedbackCard = {
  background: "var(--bg-card)",
  border: "1px solid var(--border-color)",
  borderRadius: 14,
  padding: "20px",
  display: "flex",
  flexDirection: "column",
  gap: 12,
};

const cardTopRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const badge = {
  padding: "3px 10px",
  borderRadius: 20,
  fontSize: 11,
  fontWeight: 700,
};

const deleteBtn = {
  background: "transparent",
  border: "1px solid rgba(239,68,68,0.2)",
  borderRadius: 8,
  color: "#ef4444",
  cursor: "pointer",
  padding: "5px 8px",
  display: "flex",
  alignItems: "center",
};

const cardMessage = {
  margin: 0,
  fontSize: 14,
  color: "var(--text-main)",
  lineHeight: 1.6,
  fontStyle: "italic",
};

const cardFooter = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-end",
  borderTop: "1px solid var(--border-color)",
  paddingTop: 10,
};

const cardUser = {
  margin: 0,
  fontWeight: 700,
  fontSize: 13,
  color: "var(--text-main)",
};

const cardEmail = {
  margin: "2px 0 0",
  fontSize: 12,
  color: "var(--text-muted)",
};

const cardTime = {
  margin: 0,
  fontSize: 11,
  color: "var(--text-muted)",
};

// ── User form styles ───────────────────────────────────────────
const formCard = {
  background: "var(--bg-card)",
  border: "1px solid var(--border-color)",
  borderRadius: 20,
  padding: "32px",
  boxShadow: "var(--shadow-md)",
};

const formLayout = {
  display: "flex",
  flexDirection: "column",
  gap: 18,
};

const fieldGroup = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
};

const submitBtn = {
  padding: "14px",
  background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
  color: "white",
  border: "none",
  borderRadius: 12,
  cursor: "pointer",
  fontWeight: 700,
  fontSize: 15,
  boxShadow: "0 4px 12px rgba(99,102,241,0.3)",
};

const successBox = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "40px 20px",
  textAlign: "center",
};

export default Feedback;
