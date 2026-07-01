import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { exportToCSV } from "../utils/exportUtils";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    productName: "",
    category: "",
    quantity: "",
    total: "",
    orderDate: "",
  });
  const [dateError, setDateError] = useState("");

  const today = new Date().toISOString().slice(0, 10);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/orders");
      setOrders(res.data);
    } catch (err) {
      setError("Failed to fetch order history from database.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    return orders.filter(
      (order) =>
        order.name.toLowerCase().includes(query) ||
        order.productName.toLowerCase().includes(query) ||
        order.category.toLowerCase().includes(query)
    );
  }, [orders, searchTerm]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "orderDate") {
      if (value && value < today) {
        setDateError("Order date cannot be in the past");
      } else {
        setDateError("");
      }
    }
    setFormData({ ...formData, [name]: value });
  };

  const addOrder = async (e) => {
    e.preventDefault();
    if (dateError || (formData.orderDate && formData.orderDate < today)) {
      alert("Order date cannot be in the past");
      return;
    }
    try {
      const res = await axios.post("http://localhost:5000/api/orders", {
        name: formData.name || "",
        address: formData.address || "",
        productName: formData.productName || "",
        category: formData.category || "",
        quantity: Number(formData.quantity) || 0,
        total: Number(formData.total) || 0,
        orderDate: formData.orderDate || today,
      });

      setOrders((prev) => [res.data, ...prev]);
      setFormData({ name: "", address: "", productName: "", category: "", quantity: "", total: "", orderDate: "" });
      setShowModal(false);
    } catch (err) {
      alert("Failed to submit order to database.");
      console.error(err);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ["name", "address", "productName", "category", "quantity", "total", "orderDate"];
    exportToCSV(headers, filteredOrders, "orders_history");
  };

  // PDF Export
  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div style={pageStyle}>
      <main style={{ maxWidth: 1200, margin: "0 auto", width: "100%", animation: "fadeIn 0.4s ease-out" }}>
        <div className="page-header" style={headerStyle}>
          <div>
            <p style={subtitleStyle}>Transaction Logs</p>
            <h1 style={titleStyle}>Order Management</h1>
          </div>
          <div className="no-print" style={{ display: "flex", gap: 12 }}>
            <button onClick={handleExportCSV} style={secondaryButton}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
              </svg>
              Export CSV
            </button>
            <button onClick={handleExportPDF} style={secondaryButton}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" />
                <rect width="12" height="8" x="6" y="14" rx="1" />
              </svg>
              Print Report
            </button>
            <button onClick={() => setShowModal(true)} style={primaryButton}>
              + Add Order
            </button>
          </div>
        </div>

        <div className="no-print" style={filterRow}>
          <input
            type="search"
            placeholder="Search by customer, product, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={searchInput}
          />
          <div style={filterInfo}>{filteredOrders.length} records found</div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>Loading orders database...</div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--danger)" }}>{error}</div>
        ) : (
          <div style={tableContainer}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={tableHead}>Customer Name</th>
                  <th style={tableHead}>Address</th>
                  <th style={tableHead}>Product Name</th>
                  <th style={tableHead}>Category</th>
                  <th style={tableHead}>Qty</th>
                  <th style={tableHead}>Total Value</th>
                  <th style={tableHead}>Order Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => (
                  <tr key={o.id} style={tableRow}>
                    <td style={tableData}><strong>{o.name}</strong></td>
                    <td style={tableData}>{o.address}</td>
                    <td style={tableData}>{o.productName}</td>
                    <td style={tableData}><span style={badgeStyle}>{o.category}</span></td>
                    <td style={tableData}>{o.quantity}</td>
                    <td style={{ ...tableData, fontWeight: 700, color: "var(--primary)" }}>${Number(o.total).toFixed(2)}</td>
                    <td style={tableData}>{o.orderDate}</td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan="7" style={{ textAlign: "center", padding: 30, color: "var(--text-muted)" }}>
                      No orders records in the database.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* MODAL */}
      {showModal && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <div style={modalHeader}>
              <h2 style={{ margin: 0, fontSize: "20px" }}>Create New Order</h2>
              <button onClick={() => setShowModal(false)} style={closeBtn}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" x2="6" y1="6" y2="18" />
                  <line x1="6" x2="18" y1="6" y2="18" />
                </svg>
              </button>
            </div>
            <form onSubmit={addOrder} style={formLayout}>
              <div style={formGroup}>
                <label style={labelStyle}>Customer Name</label>
                <input name="name" value={formData.name} onChange={handleChange} required style={inputStyle} placeholder="e.g. Arif Khan" />
              </div>
              <div style={formGroup}>
                <label style={labelStyle}>Delivery Address</label>
                <input name="address" value={formData.address} onChange={handleChange} required style={inputStyle} placeholder="e.g. Colombo, Sri Lanka" />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={formGroup}>
                  <label style={labelStyle}>Product Name</label>
                  <input name="productName" value={formData.productName} onChange={handleChange} required style={inputStyle} placeholder="e.g. Keyboard" />
                </div>
                <div style={formGroup}>
                  <label style={labelStyle}>Category</label>
                  <input name="category" value={formData.category} onChange={handleChange} required style={inputStyle} placeholder="e.g. Tech" />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={formGroup}>
                  <label style={labelStyle}>Quantity</label>
                  <input name="quantity" type="number" min="1" value={formData.quantity} onChange={handleChange} required style={inputStyle} placeholder="1" />
                </div>
                <div style={formGroup}>
                  <label style={labelStyle}>Total Price ($)</label>
                  <input name="total" type="number" min="0" step="0.01" value={formData.total} onChange={handleChange} required style={inputStyle} placeholder="0.00" />
                </div>
              </div>
              <div style={formGroup}>
                <label style={labelStyle}>Order Date</label>
                <input name="orderDate" type="date" min={today} value={formData.orderDate} onChange={handleChange} style={inputStyle} />
                {dateError && <div style={{ color: "var(--danger)", marginTop: "4px", fontSize: "12px" }}>{dateError}</div>}
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                <button type="submit" style={saveBtn}>Submit Order</button>
                <button type="button" onClick={() => setShowModal(false)} style={cancelBtn}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;

// Styles matching design system variables
const pageStyle = {
  padding: "32px",
  minHeight: "100vh",
  transition: "all 0.3s ease",
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 20,
  marginBottom: 32,
};

const subtitleStyle = {
  margin: 0,
  color: "var(--text-muted)",
  fontSize: "13px",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "1.2px",
};

const titleStyle = {
  margin: "6px 0 0",
  fontSize: "30px",
  fontWeight: 800,
  color: "var(--text-main)",
};

const primaryButton = {
  background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)",
  color: "var(--text-on-dark)",
  border: "none",
  padding: "12px 20px",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "14px",
  boxShadow: "0 4px 12px var(--primary-glow)",
};

const secondaryButton = {
  background: "var(--bg-card)",
  border: "1px solid var(--border-color)",
  borderRadius: "10px",
  color: "var(--text-main)",
  padding: "12px 20px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "14px",
  display: "flex",
  alignItems: "center",
  gap: 8,
};

const filterRow = {
  display: "flex",
  gap: 16,
  alignItems: "center",
  marginBottom: 24,
};

const searchInput = {
  flex: 1,
  padding: "12px 18px",
  borderRadius: "12px",
  border: "1px solid var(--input-border)",
  background: "var(--bg-input)",
  color: "var(--text-main)",
  outline: "none",
  fontSize: "14px",
};

const filterInfo = {
  color: "var(--text-muted)",
  fontWeight: 500,
  fontSize: "14px",
};

const tableContainer = {
  background: "var(--bg-card)",
  borderRadius: "16px",
  border: "1px solid var(--border-color)",
  boxShadow: "var(--shadow-md)",
  overflowX: "auto",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
};

const tableHead = {
  borderBottom: "1px solid var(--border-color)",
  padding: "16px 20px",
  textAlign: "left",
  color: "var(--text-muted)",
  fontWeight: 600,
  fontSize: "13px",
  background: "rgba(0,0,0,0.02)",
};

const tableRow = {
  borderBottom: "1px solid var(--border-color)",
  transition: "background 0.2s",
};

const tableData = {
  padding: "16px 20px",
  fontSize: "14px",
  color: "var(--text-main)",
};

const badgeStyle = {
  background: "var(--primary-glow)",
  color: "var(--primary)",
  padding: "4px 10px",
  borderRadius: "999px",
  fontSize: "11px",
  fontWeight: 700,
};

// Modal styles
const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "rgba(0,0,0,0.4)",
  backdropFilter: "blur(4px)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
  animation: "fadeIn 0.2s ease-out",
};

const modalStyle = {
  background: "var(--bg-card)",
  width: "480px",
  padding: "32px",
  borderRadius: "20px",
  border: "1px solid var(--border-color)",
  boxShadow: "var(--shadow-lg)",
};

const modalHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 24,
  color: "var(--text-main)",
};

const closeBtn = {
  background: "transparent",
  border: "none",
  color: "var(--text-muted)",
  cursor: "pointer",
};

const formLayout = {
  display: "flex",
  flexDirection: "column",
  gap: 16,
};

const formGroup = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
};

const labelStyle = {
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text-muted)",
};

const inputStyle = {
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid var(--input-border)",
  background: "var(--bg-input)",
  color: "var(--text-main)",
  outline: "none",
  fontSize: "14px",
};

const saveBtn = {
  flex: 1,
  padding: "14px",
  background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)",
  color: "var(--text-on-dark)",
  border: "none",
  borderRadius: "12px",
  cursor: "pointer",
  fontWeight: 700,
  fontSize: "15px",
};

const cancelBtn = {
  flex: 1,
  padding: "14px",
  background: "rgba(0,0,0,0.05)",
  border: "1px solid var(--border-color)",
  color: "var(--text-main)",
  borderRadius: "12px",
  cursor: "pointer",
  fontWeight: 700,
  fontSize: "15px",
};
