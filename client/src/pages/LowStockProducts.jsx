import React, { useState, useEffect } from "react";
import axios from "axios";

function LowStockProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLowStock = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/products/low-stock");
      setProducts(res.data);
    } catch (err) {
      setError("Failed to fetch low-stock products.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLowStock();
  }, []);

  const getStockBadge = (stock) => {
    if (stock === 0) return { label: "Out of Stock", color: "#ef4444", bg: "rgba(239,68,68,0.12)" };
    if (stock <= 5) return { label: "Critical", color: "#f97316", bg: "rgba(249,115,22,0.12)" };
    return { label: "Low Stock", color: "#eab308", bg: "rgba(234,179,8,0.12)" };
  };

  return (
    <div style={pageWrapper}>
      {/* Header */}
      <div style={headerRow}>
        <div>
          <h1 style={pageTitle}>Low Stock Monitor</h1>
          <p style={pageSubtitle}>Products that need restocking (stock ≤ 10 units)</p>
        </div>
        <button onClick={fetchLowStock} style={refreshBtn}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
            <path d="M8 16H3v5" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Summary Card */}
      <div style={summaryCard}>
        <div style={summaryItem}>
          <span style={summaryNumber}>{products.length}</span>
          <span style={summaryLabel}>Low Stock Items</span>
        </div>
        <div style={summaryDivider} />
        <div style={summaryItem}>
          <span style={{ ...summaryNumber, color: "#ef4444" }}>
            {products.filter((p) => p.stock === 0).length}
          </span>
          <span style={summaryLabel}>Out of Stock</span>
        </div>
        <div style={summaryDivider} />
        <div style={summaryItem}>
          <span style={{ ...summaryNumber, color: "#f97316" }}>
            {products.filter((p) => p.stock > 0 && p.stock <= 5).length}
          </span>
          <span style={summaryLabel}>Critical (≤ 5)</span>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div style={centerMsg}>
          <div style={spinner} />
          <p style={{ color: "#94a3b8", marginTop: 12 }}>Loading products...</p>
        </div>
      ) : error ? (
        <div style={errorBox}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
          {error}
        </div>
      ) : products.length === 0 ? (
        <div style={emptyBox}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <p style={{ color: "#4ade80", fontWeight: 600, marginTop: 12 }}>All products are well stocked!</p>
          <p style={{ color: "#64748b", fontSize: 13 }}>No items below the threshold of 10 units.</p>
        </div>
      ) : (
        <div style={tableWrapper}>
          <table style={tableStyle}>
            <thead>
              <tr>
                {["Product Name", "Category", "Price", "Stock", "Status"].map((h) => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((product, i) => {
                const badge = getStockBadge(product.stock);
                return (
                  <tr key={product.id || product._id} style={i % 2 === 0 ? trEven : trOdd}>
                    <td style={tdStyle}>
                      <div style={productNameCell}>
                        <div style={productDot} />
                        {product.name}
                      </div>
                    </td>
                    <td style={tdStyle}>
                      <span style={categoryBadge}>{product.category}</span>
                    </td>
                    <td style={tdStyle}>${Number(product.price).toFixed(2)}</td>
                    <td style={tdStyle}>
                      <span style={{ fontWeight: 700, color: badge.color, fontSize: 15 }}>
                        {product.stock}
                      </span>
                    </td>
                    <td style={tdStyle}>
                      <span style={{ ...statusBadge, color: badge.color, background: badge.bg }}>
                        {badge.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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
  color: "var(--text-primary, #f1f5f9)",
};

const pageSubtitle = {
  fontSize: 14,
  color: "#94a3b8",
  margin: 0,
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

const summaryCard = {
  display: "flex",
  alignItems: "center",
  gap: 0,
  background: "var(--bg-card, rgba(19,26,44,0.8))",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 16,
  padding: "20px 32px",
  marginBottom: 28,
  flexWrap: "wrap",
};

const summaryItem = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "0 32px",
};

const summaryNumber = {
  fontSize: 32,
  fontWeight: 800,
  color: "#eab308",
  lineHeight: 1,
};

const summaryLabel = {
  fontSize: 12,
  color: "#64748b",
  marginTop: 4,
  fontWeight: 500,
};

const summaryDivider = {
  width: 1,
  height: 40,
  background: "rgba(255,255,255,0.07)",
};

const centerMsg = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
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
  display: "flex",
  alignItems: "center",
  gap: 8,
  background: "rgba(239,68,68,0.1)",
  border: "1px solid rgba(239,68,68,0.2)",
  padding: "14px 18px",
  borderRadius: 12,
  color: "#f87171",
  fontSize: 14,
};

const emptyBox = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "60px 0",
  textAlign: "center",
};

const tableWrapper = {
  background: "var(--bg-card, rgba(19,26,44,0.8))",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 16,
  overflow: "hidden",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
};

const thStyle = {
  padding: "14px 20px",
  textAlign: "left",
  fontSize: 12,
  fontWeight: 700,
  color: "#64748b",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  borderBottom: "1px solid rgba(255,255,255,0.06)",
  background: "rgba(0,0,0,0.15)",
};

const trEven = { background: "transparent" };
const trOdd = { background: "rgba(255,255,255,0.02)" };

const tdStyle = {
  padding: "14px 20px",
  fontSize: 14,
  color: "var(--text-primary, #e2e8f0)",
  borderBottom: "1px solid rgba(255,255,255,0.04)",
};

const productNameCell = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  fontWeight: 600,
};

const productDot = {
  width: 8,
  height: 8,
  borderRadius: "50%",
  background: "#ef4444",
  flexShrink: 0,
};

const categoryBadge = {
  padding: "3px 10px",
  borderRadius: 20,
  fontSize: 12,
  fontWeight: 600,
  background: "rgba(99,102,241,0.12)",
  color: "#818cf8",
};

const statusBadge = {
  padding: "4px 12px",
  borderRadius: 20,
  fontSize: 12,
  fontWeight: 700,
};

export default LowStockProducts;
