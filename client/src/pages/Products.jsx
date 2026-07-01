import React, { useState, useMemo, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { exportToCSV } from "../utils/exportUtils";

function Products() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [editId, setEditId] = useState(null);

  // Fetch all products from API
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/products");
      setProducts(res.data);
    } catch (err) {
      setError("Failed to fetch products from database.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    return products.filter((product) =>
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query)
    );
  }, [products, searchTerm]);

  const totalProducts = products.length;
  const lowStockCount = products.filter((product) => product.stock <= 10).length;
  const averagePrice = useMemo(() => {
    if (!products.length) return 0;
    return (products.reduce((sum, product) => sum + Number(product.price), 0) / products.length).toFixed(2);
  }, [products]);

  const scrollToForm = () => {
    setEditId(null);
    setName("");
    setCategory("");
    setPrice("");
    setStock("");
    const el = document.getElementById("new-product-form");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const addOrUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        // Update product
        const res = await axios.put(`http://localhost:5000/api/products/${editId}`, {
          name: name.trim(),
          category: category.trim(),
          price: Number(price),
          stock: Number(stock),
        });
        setProducts((prev) => prev.map((p) => (p.id === editId ? res.data : p)));
        setEditId(null);
      } else {
        // Create product
        const res = await axios.post("http://localhost:5000/api/products", {
          name: name.trim(),
          category: category.trim(),
          price: Number(price),
          stock: Number(stock),
        });
        setProducts((prev) => [res.data, ...prev]);
      }

      setName("");
      setCategory("");
      setPrice("");
      setStock("");
    } catch (err) {
      alert("Failed to save product to database.");
      console.error(err);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert("Failed to delete product.");
      console.error(err);
    }
  };

  const openEdit = (product) => {
    setEditId(product.id);
    setName(product.name);
    setCategory(product.category);
    setPrice(String(product.price));
    setStock(String(product.stock));
    const el = document.getElementById("new-product-form");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ["name", "category", "price", "stock"];
    exportToCSV(headers, filteredProducts, "products_catalog");
  };

  // PDF Export
  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div style={pageStyle}>
      <main style={{ maxWidth: 1200, margin: "0 auto", width: "100%", animation: "fadeIn 0.4s ease-out" }}>
        {isAdmin && lowStockCount > 0 && (
          <div style={alertBanner}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: "var(--danger)" }}>
              <circle cx="12" cy="12" r="10" />
              <line x1="12" x2="12" y1="8" y2="12" />
              <line x1="12" x2="12.01" y1="16" y2="16" />
            </svg>
            <strong style={{ color: "var(--danger)" }}>Low stock alert:</strong> {lowStockCount} item{lowStockCount > 1 ? "s are" : " is"} low in stock (less than or equal to 10).
          </div>
        )}

        <div className="page-header" style={headerStyle}>
          <div>
            <p style={subtitleStyle}>Product Catalog</p>
            <h1 style={titleStyle}>Inventory Management</h1>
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
            {isAdmin && (
              <button style={primaryButton} onClick={scrollToForm}>
                + New Product
              </button>
            )}
          </div>
        </div>

        <div className="metrics-grid" style={metricsGrid}>
          <div className="metric-card" style={metricCard}>
            <p style={metricLabel}>Total Products</p>
            <p style={metricValue}>{loading ? "..." : totalProducts}</p>
          </div>
          <div className="metric-card" style={metricCard}>
            <p style={metricLabel}>Low Stock Items</p>
            <p style={metricValue}>{loading ? "..." : lowStockCount}</p>
          </div>
          <div className="metric-card" style={metricCard}>
            <p style={metricLabel}>Average Price</p>
            <p style={metricValue}>{loading ? "..." : `$${averagePrice}`}</p>
          </div>
        </div>

        <div className="no-print" style={filterRow}>
          <div style={{ position: "relative", flex: 1, minWidth: 260 }}>
            <input
              type="search"
              placeholder="Search products or categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={searchInput}
            />
          </div>
          <div style={filterInfo}>{filteredProducts.length} results found</div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>Loading products catalog...</div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--danger)" }}>{error}</div>
        ) : (
          <div style={cardGrid}>
            {filteredProducts.map((product) => (
              <div key={product.id} className="product-card" style={productCard}>
                <div style={cardHeader}>
                  <span style={chip}>{product.category}</span>
                  {isAdmin && (
                    <div className="no-print" style={{ display: "flex", gap: 6 }}>
                      <button style={cardActionButton} onClick={() => openEdit(product)} title="Edit">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                        </svg>
                      </button>
                      <button style={cardDeleteButton} onClick={() => deleteProduct(product.id)} title="Delete">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
                <h2 style={productName}>{product.name}</h2>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                  <div>
                    <p style={productDetail}>
                      Stock:{" "}
                      <strong style={{ color: product.stock <= 10 ? "var(--danger)" : "var(--text-main)" }}>
                        {product.stock}
                      </strong>
                    </p>
                    <p style={productPrice}>${Number(product.price).toFixed(2)}</p>
                  </div>
                  {product.stock <= 10 && (
                    <span style={lowStockBadge}>Low Stock</span>
                  )}
                </div>
              </div>
            ))}
            {filteredProducts.length === 0 && (
              <div style={{ gridColumn: "1/-1", textAlign: "center", padding: 40, color: "var(--text-muted)", background: "var(--bg-card)", borderRadius: "16px" }}>
                No products found.
              </div>
            )}
          </div>
        )}

        {isAdmin && (
          <section id="new-product-form" className="no-print" style={formSection}>
            <div style={formHeader}>
              <h2 style={{ margin: 0, fontSize: 20 }}>{editId ? "Update Product" : "Add New Product"}</h2>
              <p style={formSubtitle}>Create or update an inventory item details stored in the database.</p>
            </div>
            <form onSubmit={addOrUpdateProduct} style={formGrid}>
              <div style={formGroup}>
                <label style={labelStyle}>Product Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bluetooth Speaker" style={inputStyle} required />
              </div>
              <div style={formGroup}>
                <label style={labelStyle}>Category</label>
                <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Electronics" style={inputStyle} required />
              </div>
              <div style={formGroup}>
                <label style={labelStyle}>Price ($)</label>
                <input value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="0" step="0.01" placeholder="0.00" style={inputStyle} required />
              </div>
              <div style={formGroup}>
                <label style={labelStyle}>Stock Quantity</label>
                <input value={stock} onChange={(e) => setStock(e.target.value)} type="number" min="0" placeholder="0" style={inputStyle} required />
              </div>
              <div style={{ gridColumn: "1/-1", marginTop: 8 }}>
                <button type="submit" style={primaryButtonFull}>{editId ? "Update Product" : "Save Product"}</button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}

export default Products;

// Premium Custom Styles leveraging CSS Variables
const pageStyle = {
  padding: "32px",
  minHeight: "100vh",
  transition: "all 0.3s ease",
};

const alertBanner = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  background: "rgba(239, 68, 68, 0.08)",
  border: "1px solid rgba(239, 68, 68, 0.15)",
  padding: "14px 20px",
  borderRadius: "12px",
  marginBottom: "24px",
  fontSize: "14px",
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
  display: "flex",
  alignItems: "center",
  gap: 8,
  boxShadow: "0 4px 12px var(--primary-glow)",
  transition: "all 0.2s ease",
};

const primaryButtonFull = {
  ...primaryButton,
  width: "100%",
  justifyContent: "center",
  padding: "14px",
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
  transition: "all 0.2s ease",
};

const metricsGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: 20,
  marginBottom: 32,
};

const metricCard = {
  background: "var(--bg-card)",
  borderRadius: "16px",
  padding: "24px",
  border: "1px solid var(--border-color)",
  boxShadow: "var(--shadow-md)",
  transition: "all 0.3s ease",
};

const metricLabel = {
  margin: 0,
  color: "var(--text-muted)",
  fontSize: "13px",
  fontWeight: 600,
};

const metricValue = {
  margin: "12px 0 0",
  fontSize: "32px",
  fontWeight: 800,
  color: "var(--text-main)",
};

const filterRow = {
  display: "flex",
  gap: 16,
  flexWrap: "wrap",
  alignItems: "center",
  marginBottom: 24,
};

const searchInput = {
  width: "100%",
  padding: "12px 18px",
  borderRadius: "12px",
  border: "1px solid var(--input-border)",
  background: "var(--bg-input)",
  color: "var(--text-main)",
  outline: "none",
  fontSize: "14px",
  transition: "all 0.2s ease",
};

const filterInfo = {
  color: "var(--text-muted)",
  fontWeight: 500,
  fontSize: "14px",
};

const cardGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: 24,
  marginBottom: 40,
};

const productCard = {
  background: "var(--bg-card)",
  borderRadius: "20px",
  padding: "24px",
  border: "1px solid var(--border-color)",
  boxShadow: "var(--shadow-md)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  minHeight: "200px",
  transition: "transform 0.3s ease, box-shadow 0.3s ease",
  animation: "fadeIn 0.3s ease-out",
};

const cardHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 16,
};

const chip = {
  background: "var(--primary-glow)",
  color: "var(--primary)",
  padding: "6px 12px",
  borderRadius: "999px",
  fontSize: "11px",
  fontWeight: 700,
  letterSpacing: "0.5px",
};

const cardActionButton = {
  background: "transparent",
  border: "1px solid var(--border-color)",
  borderRadius: "8px",
  color: "var(--text-muted)",
  padding: "6px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "all 0.2s",
};

const cardDeleteButton = {
  ...cardActionButton,
  color: "var(--danger)",
  borderColor: "rgba(239, 68, 68, 0.15)",
};

const productName = {
  margin: "0 0 12px",
  fontSize: "20px",
  fontWeight: 700,
  color: "var(--text-main)",
};

const productDetail = {
  margin: "0 0 6px",
  color: "var(--text-muted)",
  fontSize: "14px",
};

const productPrice = {
  margin: 0,
  fontSize: "24px",
  fontWeight: 800,
  color: "var(--primary)",
};

const lowStockBadge = {
  background: "rgba(239, 68, 68, 0.1)",
  color: "var(--danger)",
  fontSize: "11px",
  fontWeight: 700,
  padding: "4px 8px",
  borderRadius: "6px",
};

const formSection = {
  background: "var(--bg-card)",
  borderRadius: "20px",
  padding: "28px",
  border: "1px solid var(--border-color)",
  boxShadow: "var(--shadow-lg)",
  marginTop: "16px",
};

const formHeader = {
  marginBottom: 20,
};

const formSubtitle = {
  margin: "6px 0 0",
  fontSize: "13px",
  color: "var(--text-muted)",
};

const formGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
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
  transition: "all 0.2s ease",
};
