import React, { useState, useEffect } from "react";
import axios from "axios";

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all | pending | notified

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/alerts");
      setAlerts(res.data);
    } catch (err) {
      console.error("Failed to fetch alerts", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleNotify = async (id) => {
    try {
      const res = await axios.put(`http://localhost:5000/api/alerts/${id}/notify`);
      setAlerts((prev) => prev.map((a) => (a._id === id ? res.data : a)));
    } catch (err) {
      console.error("Failed to notify", err);
    }
  };

  const handleDismiss = async (id) => {
    if (!window.confirm("Dismiss this alert?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/alerts/${id}`);
      setAlerts((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      console.error("Failed to dismiss", err);
    }
  };

  const filtered = alerts.filter((a) => filter === "all" || a.status === filter);
  const pendingCount = alerts.filter((a) => a.status === "pending").length;
  const notifiedCount = alerts.filter((a) => a.status === "notified").length;

  const getStockColor = (stock) => {
    if (stock === 0) return "#ef4444";
    if (stock <= 5) return "#f97316";
    return "#eab308";
  };

  const getStockLabel = (stock) => {
    if (stock === 0) return "Out of Stock";
    if (stock <= 5) return "Critical";
    return "Low Stock";
  };

  return (
    <div style={pageWrapper}>
      {/* Header */}
      <div style={headerRow}>
        <div>
          <h1 style={pageTitle}>Low-Stock Alerts</h1>
          <p style={pageSubtitle}>
            Review products below the minimum stock level and notify suppliers to replenish inventory.
          </p>
        </div>
        <button onClick={fetchAlerts} style={refreshBtn}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
            <path d="M8 16H3v5" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div style={summaryRow}>
        <div style={summaryCard}>
          <span style={{ ...summaryNum, color: "#eab308" }}>{alerts.length}</span>
          <span style={summaryLabel}>Total Alerts</span>
        </div>
        <div style={summaryCard}>
          <span style={{ ...summaryNum, color: "#ef4444" }}>{pendingCount}</span>
          <span style={summaryLabel}>Pending</span>
        </div>
        <div style={summaryCard}>
          <span style={{ ...summaryNum, color: "#22c55e" }}>{notifiedCount}</span>
          <span style={summaryLabel}>Supplier Notified</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={tabRow}>
        {["all", "pending", "notified"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            style={filter === tab ? activeTab : inactiveTab}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Alert List */}
      {loading ? (
        <div style={centerMsg}>
          <div style={spinner} />
          <p style={{ color: "#94a3b8", marginTop: 12 }}>Loading alerts...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={emptyBox}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <p style={{ color: "#4ade80", fontWeight: 600, marginTop: 12 }}>No alerts in this category.</p>
        </div>
      ) : (
        <div style={alertList}>
          {filtered.map((alert) => {
            const color = getStockColor(alert.stock);
            const label = getStockLabel(alert.stock);
            const isNotified = alert.status === "notified";
            return (
              <div key={alert._id} style={{ ...alertCard, borderLeft: `4px solid ${color}`, opacity: isNotified ? 0.75 : 1 }}>
                {/* Left: info */}
                <div style={alertInfo}>
                  <div style={alertTopRow}>
                    <span style={{ ...stockBadge, color, background: color + "20" }}>{label}</span>
                    {isNotified && (
                      <span style={notifiedBadge}>
                        ✓ Supplier Notified
                      </span>
                    )}
                  </div>
                  <h3 style={alertProductName}>{alert.productName}</h3>
                  <div style={alertMeta}>
                    <span style={metaChip}>{alert.category}</span>
                    <span style={{ color: "#94a3b8", fontSize: 13 }}>
                      Stock: <strong style={{ color }}>{alert.stock}</strong> units remaining
                    </span>
                    <span style={{ color: "#64748b", fontSize: 12 }}>
                      Generated: {new Date(alert.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </span>
                    {isNotified && alert.notifiedAt && (
                      <span style={{ color: "#22c55e", fontSize: 12 }}>
                        Notified: {new Date(alert.notifiedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: actions */}
                <div style={alertActions}>
                  {!isNotified && (
                    <button onClick={() => handleNotify(alert._id)} style={notifyBtn}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.99 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.92 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                      Notify Supplier
                    </button>
                  )}
                  <button onClick={() => handleDismiss(alert._id)} style={dismissBtn}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" x2="6" y1="6" y2="18" /><line x1="6" x2="18" y1="6" y2="18" />
                    </svg>
                    Dismiss
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Styles
const pageWrapper = {
  padding: "32px",
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  color: "var(--text-primary, #f1f5f9)",
  minHeight: "100vh",
};

const headerRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  marginBottom: 24,
  flexWrap: "wrap",
  gap: 12,
};

const pageTitle = {
  fontSize: 26,
  fontWeight: 800,
  margin: "0 0 4px",
  color: "var(--text-main, #f1f5f9)",
};

const pageSubtitle = {
  fontSize: 14,
  color: "#94a3b8",
  margin: 0,
  maxWidth: 520,
};

const refreshBtn = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  padding: "10px 18px",
  background: "rgba(99,102,241,0.12)",
  border: "1px solid rgba(99,102,241,0.25)",
  borderRadius: 10,
  color: "#818cf8",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
};

const summaryRow = {
  display: "flex",
  gap: 16,
  marginBottom: 24,
  flexWrap: "wrap",
};

const summaryCard = {
  flex: 1,
  minWidth: 140,
  background: "var(--bg-card, rgba(19,26,44,0.8))",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 14,
  padding: "20px 24px",
  display: "flex",
  flexDirection: "column",
  gap: 4,
};

const summaryNum = {
  fontSize: 30,
  fontWeight: 800,
  lineHeight: 1,
};

const summaryLabel = {
  fontSize: 12,
  color: "#64748b",
  fontWeight: 500,
};

const tabRow = {
  display: "flex",
  gap: 8,
  marginBottom: 20,
};

const baseTab = {
  padding: "8px 20px",
  borderRadius: 8,
  border: "1px solid transparent",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
  transition: "all 0.2s",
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
  border: "1px solid rgba(255,255,255,0.07)",
  color: "#64748b",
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

const emptyBox = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "60px 0",
  textAlign: "center",
};

const alertList = {
  display: "flex",
  flexDirection: "column",
  gap: 14,
};

const alertCard = {
  background: "var(--bg-card, rgba(19,26,44,0.8))",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 14,
  padding: "20px 24px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 20,
  flexWrap: "wrap",
  transition: "opacity 0.3s",
};

const alertInfo = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
  flex: 1,
};

const alertTopRow = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  flexWrap: "wrap",
};

const stockBadge = {
  padding: "3px 10px",
  borderRadius: 20,
  fontSize: 11,
  fontWeight: 700,
};

const notifiedBadge = {
  padding: "3px 10px",
  borderRadius: 20,
  fontSize: 11,
  fontWeight: 700,
  background: "rgba(34,197,94,0.12)",
  color: "#22c55e",
};

const alertProductName = {
  margin: 0,
  fontSize: 17,
  fontWeight: 700,
  color: "var(--text-main, #f1f5f9)",
};

const alertMeta = {
  display: "flex",
  alignItems: "center",
  gap: 14,
  flexWrap: "wrap",
};

const metaChip = {
  padding: "2px 10px",
  borderRadius: 20,
  fontSize: 12,
  fontWeight: 600,
  background: "rgba(99,102,241,0.12)",
  color: "#818cf8",
};

const alertActions = {
  display: "flex",
  gap: 10,
  flexShrink: 0,
  flexWrap: "wrap",
};

const notifyBtn = {
  display: "flex",
  alignItems: "center",
  gap: 7,
  padding: "10px 18px",
  background: "rgba(34,197,94,0.12)",
  border: "1px solid rgba(34,197,94,0.25)",
  borderRadius: 10,
  color: "#22c55e",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 700,
};

const dismissBtn = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  padding: "10px 14px",
  background: "transparent",
  border: "1px solid rgba(239,68,68,0.2)",
  borderRadius: 10,
  color: "#ef4444",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
};

export default Alerts;
