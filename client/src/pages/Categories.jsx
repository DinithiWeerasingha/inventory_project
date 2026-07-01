import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

function Categories() {
  const { isAdmin } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/categories");
      setCategories(res.data);
    } catch (err) {
      setError("Failed to fetch categories list from database.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const addOrUpdateCategory = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        // Update
        const res = await axios.put(`http://localhost:5000/api/categories/${editId}`, formData);
        setCategories((prev) => prev.map((c) => (c.id === editId ? res.data : c)));
        setEditId(null);
      } else {
        // Create
        const res = await axios.post("http://localhost:5000/api/categories", formData);
        setCategories((prev) => [...prev, res.data]);
      }

      setFormData({ name: "", description: "" });
      setShowModal(false);
    } catch (err) {
      alert("Failed to save category. Note: Category names must be unique.");
      console.error(err);
    }
  };

  const openEdit = (category) => {
    setEditId(category.id);
    setFormData({
      name: category.name,
      description: category.description,
    });
    setShowModal(true);
  };

  const deleteCategory = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/categories/${id}`);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert("Failed to delete category.");
      console.error(err);
    }
  };

  return (
    <div style={pageStyle}>
      <main style={{ maxWidth: 1200, margin: "0 auto", width: "100%", animation: "fadeIn 0.4s ease-out" }}>
        
        <div style={headerStyle}>
          <div>
            <p style={subtitleStyle}>Grouping</p>
            <h1 style={titleStyle}>Category Management</h1>
          </div>
          {isAdmin && (
            <button
              onClick={() => {
                setShowModal(true);
                setEditId(null);
                setFormData({ name: "", description: "" });
              }}
              style={primaryButton}
            >
              + Add Category
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>Loading categories...</div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--danger)" }}>{error}</div>
        ) : (
          <div style={tableContainer}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={tableHead}>Category Name</th>
                  <th style={tableHead}>Description</th>
                  <th style={tableHead}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id} style={tableRow}>
                    <td style={tableData}><strong>{category.name}</strong></td>
                    <td style={tableData}>{category.description}</td>
                    <td style={tableData}>
                      {isAdmin ? (
                        <div style={{ display: "flex", gap: 8 }}>
                          <button onClick={() => openEdit(category)} style={editBtnStyle}>Edit</button>
                          <button onClick={() => deleteCategory(category.id)} style={deleteBtnStyle}>Delete</button>
                        </div>
                      ) : (
                        <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>View only</span>
                      )}
                    </td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan="3" style={{ textAlign: "center", padding: 30, color: "var(--text-muted)" }}>
                      No categories registered yet.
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
              <h2 style={{ margin: 0, fontSize: "20px" }}>{editId ? "Edit Category" : "Add New Category"}</h2>
              <button onClick={() => setShowModal(false)} style={closeBtn}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" x2="6" y1="6" y2="18" />
                  <line x1="6" x2="18" y1="6" y2="18" />
                </svg>
              </button>
            </div>
            <form onSubmit={addOrUpdateCategory} style={formLayout}>
              <div style={formGroup}>
                <label style={labelStyle}>Category Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Technology"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>
              <div style={formGroup}>
                <label style={labelStyle}>Description</label>
                <textarea
                  name="description"
                  placeholder="Brief description of products in this category"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  style={{ ...inputStyle, height: "100px", resize: "vertical" }}
                />
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                <button type="submit" style={saveBtn}>{editId ? "Update" : "Add Category"}</button>
                <button type="button" onClick={() => setShowModal(false)} style={cancelBtn}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Categories;

// Custom styling variables mapping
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