import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

function Suppliers() {
  const { isAdmin } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/suppliers");
      setSuppliers(res.data);
    } catch (err) {
      setError("Failed to fetch suppliers directory from database.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const addOrUpdateSupplier = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        // Update
        const res = await axios.put(`http://localhost:5000/api/suppliers/${editId}`, formData);
        setSuppliers((prev) => prev.map((s) => (s.id === editId ? res.data : s)));
        setEditId(null);
      } else {
        // Create
        const res = await axios.post("http://localhost:5000/api/suppliers", formData);
        setSuppliers((prev) => [res.data, ...prev]);
      }

      setFormData({ name: "", email: "", phone: "", address: "" });
      setShowModal(false);
    } catch (err) {
      alert("Failed to save supplier details.");
      console.error(err);
    }
  };

  const openEdit = (supplier) => {
    setEditId(supplier.id);
    setFormData({
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
    });
    setShowModal(true);
  };

  const deleteSupplier = async (id) => {
    if (!window.confirm("Are you sure you want to delete this supplier?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/suppliers/${id}`);
      setSuppliers((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      alert("Failed to delete supplier.");
      console.error(err);
    }
  };

  return (
    <div style={pageStyle}>
      <main style={{ maxWidth: 1200, margin: "0 auto", width: "100%", animation: "fadeIn 0.4s ease-out" }}>
        
        <div style={headerStyle}>
          <div>
            <p style={subtitleStyle}>Partners</p>
            <h1 style={titleStyle}>Supplier Management</h1>
          </div>
          {isAdmin && (
            <button
              onClick={() => {
                setShowModal(true);
                setEditId(null);
                setFormData({ name: "", email: "", phone: "", address: "" });
              }}
              style={primaryButton}
            >
              + Add Supplier
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>Loading suppliers list...</div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--danger)" }}>{error}</div>
        ) : (
          <div style={tableContainer}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={tableHead}>Name</th>
                  <th style={tableHead}>Email</th>
                  <th style={tableHead}>Phone</th>
                  <th style={tableHead}>Address</th>
                  <th style={tableHead}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier.id} style={tableRow}>
                    <td style={tableData}><strong>{supplier.name}</strong></td>
                    <td style={tableData}>{supplier.email}</td>
                    <td style={tableData}>{supplier.phone}</td>
                    <td style={tableData}>{supplier.address}</td>
                    <td style={tableData}>
                      {isAdmin ? (
                        <div style={{ display: "flex", gap: 8 }}>
                          <button onClick={() => openEdit(supplier)} style={editBtnStyle}>Edit</button>
                          <button onClick={() => deleteSupplier(supplier.id)} style={deleteBtnStyle}>Delete</button>
                        </div>
                      ) : (
                        <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>View only</span>
                      )}
                    </td>
                  </tr>
                ))}
                {suppliers.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", padding: 30, color: "var(--text-muted)" }}>
                      No suppliers on file.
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
              <h2 style={{ margin: 0, fontSize: "20px" }}>{editId ? "Edit Supplier Details" : "Add New Supplier"}</h2>
              <button onClick={() => setShowModal(false)} style={closeBtn}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" x2="6" y1="6" y2="18" />
                  <line x1="6" x2="18" y1="6" y2="18" />
                </svg>
              </button>
            </div>
            <form onSubmit={addOrUpdateSupplier} style={formLayout}>
              <div style={formGroup}>
                <label style={labelStyle}>Supplier Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Supplier business name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>
              <div style={formGroup}>
                <label style={labelStyle}>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="name@supplier.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>
              <div style={formGroup}>
                <label style={labelStyle}>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  placeholder="Contact phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>
              <div style={formGroup}>
                <label style={labelStyle}>Office Address</label>
                <textarea
                  name="address"
                  placeholder="Business headquarters location"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  style={{ ...inputStyle, height: "100px", resize: "vertical" }}
                />
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                <button type="submit" style={saveBtn}>{editId ? "Update" : "Add Supplier"}</button>
                <button type="button" onClick={() => setShowModal(false)} style={cancelBtn}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Suppliers;

// Styles mapping to theme custom properties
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

const editBtnStyle = {
  background: "rgba(16, 185, 129, 0.1)",
  color: "var(--success)",
  border: "none",
  padding: "6px 12px",
  borderRadius: "6px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "12px",
};

const deleteBtnStyle = {
  background: "rgba(239, 68, 68, 0.1)",
  color: "var(--danger)",
  border: "none",
  padding: "6px 12px",
  borderRadius: "6px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "12px",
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
};

const modalStyle = {
  background: "var(--bg-card)",
  width: "450px",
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