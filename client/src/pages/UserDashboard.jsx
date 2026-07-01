import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const today = new Date().toISOString().slice(0, 10);

function UserDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState("");
  const [formData, setFormData] = useState({
    name: user?.name || "",
    address: "",
    quantity: "1",
    orderDate: today,
  });
  const [formError, setFormError] = useState("");
  const [activeTab, setActiveTab] = useState("browse"); // browse | myorders

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [prodRes, orderRes] = await Promise.all([
          axios.get("http://localhost:5000/api/products"),
          axios.get(`http://localhost:5000/api/orders/my/${user?.id}`),
        ]);
        setProducts(prodRes.data);
        setOrders(orderRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, searchTerm]);

  // Orders are already fetched for this user only
  const myOrders = orders;

  const openOrder = (product) => {
    setSelectedProduct(product);
    setFormData({ name: user?.name || "", address: "", quantity: "1", orderDate: today });
    setFormError("");
    setShowModal(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const submitOrder = async (e) => {
    e.preventDefault();
    if (!formData.address.trim()) {
      setFormError("Please enter a delivery address.");
      return;
    }
    const qty = Number(formData.quantity);
    if (qty < 1) {
      setFormError("Quantity must be at least 1.");
      return;
    }
    if (qty > selectedProduct.stock) {
      setFormError(`Only ${selectedProduct.stock} units available.`);
      return;
    }
    try {
      const total = (qty * Number(selectedProduct.price)).toFixed(2);
      const res = await axios.post("http://localhost:5000/api/orders", {
        name: formData.name,
        address: formData.address,
        productName: selectedProduct.name,
        category: selectedProduct.category,
        quantity: qty,
        total: Number(total),
        orderDate: formData.orderDate || today,
        userId: user?.id,
      });
      setOrders((prev) => [res.data, ...prev]);
      setShowModal(false);
      setOrderSuccess(`Order placed for "${selectedProduct.name}" — $${total}`);
      setTimeout(() => setOrderSuccess(""), 4000);
    } catch (err) {
      setFormError("Failed to place order. Please try again.");
      console.error(err);
    }
  };

  return (
    <div style={pageWrapper}>
      {/* Header */}
      <div style={headerCard}>
        <div>
          <span style={welcomeBadge}>Welcome back, {user?.name || "User"}</span>
          <h1 style={pageTitle}>My Dashboard</h1>
          <p style={pageSubtitle}>Browse available products and place orders.</p>
        </div>
        <div style={statsRow}>
          <div style={statBox}>
            <span style={statNum}>{products.length}</span>
            <span style={statLabel}>Products</span>
          </div>
          <div style={statBox}>
            <span style={{ ...statNum, color: "#6366f1" }}>{myOrders.length}</span>
            <span style={statLabel}>My Orders</span>
          </div>
          <div style={statBox}>
            <span style={{ ...statNum, color: "#22c55e" }}>
              {products.filter((p) => p.stock > 10).length}
            </span>
            <span style={statLabel}>In Stock</span>
          </div>
        </div>
      </div>

      {/* Success toast */}
      {orderSuccess && (
        <div style={successToast}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          {orderSuccess}
        </div>
      )}

      {/* Tabs */}
      <div style={tabRow}>
        <button onClick={() => setActiveTab("browse")} style={activeTab === "browse" ? activeTabBtn : tabBtn}>
          Browse Products
        </button>
        <button onClick={() => setActiveTab("myorders")} style={activeTab === "myorders" ? activeTabBtn : tabBtn}>
          My Orders {myOrders.length > 0 && <span style={tabBadge}>{myOrders.length}</span>}
        </button>
      </div>

      {loading ? (
        <div style={centerMsg}>
          <div style={spinner} />
          <p style={{ color: "#94a3b8", marginTop: 12 }}>Loading...</p>
        </div>
      ) : activeTab === "browse" ? (
        <>
          {/* Search */}
          <div style={searchRow}>
            <input
              type="search"
              placeholder="Search products or categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={searchInput}
            />
            <span style={resultCount}>{filteredProducts.length} products</span>
          </div>

          {/* Product Grid */}
          <div style={productGrid}>
            {filteredProducts.map((product) => {
              const inStock = product.stock > 0;
              return (
                <div key={product.id} style={productCard}>
                  <div style={cardTop}>
                    <span style={categoryChip}>{product.category}</span>
                    <span style={{ ...stockChip, color: inStock ? "#22c55e" : "#ef4444", background: inStock ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)" }}>
                      {inStock ? `${product.stock} in stock` : "Out of stock"}
                    </span>
                  </div>
                  <h3 style={productName}>{product.name}</h3>
                  <p style={productPrice}>${Number(product.price).toFixed(2)}</p>
                  <button
                    onClick={() => openOrder(product)}
                    disabled={!inStock}
                    style={inStock ? orderBtn : orderBtnDisabled}
                  >
                    {inStock ? "Place Order" : "Unavailable"}
                  </button>
                </div>
              );
            })}
            {filteredProducts.length === 0 && (
              <div style={emptyMsg}>No products found.</div>
            )}
          </div>
        </>
      ) : (
        /* My Orders Tab */
        <div style={tableWrapper}>
          {myOrders.length === 0 ? (
            <div style={emptyMsg}>You haven't placed any orders yet.</div>
          ) : (
            <table style={tableStyle}>
              <thead>
                <tr>
                  {["Product", "Category", "Qty", "Total", "Date"].map((h) => (
                    <th key={h} style={thStyle}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {myOrders.map((o, i) => (
                  <tr key={o.id} style={i % 2 === 0 ? trEven : trOdd}>
                    <td style={tdStyle}><strong>{o.productName}</strong></td>
                    <td style={tdStyle}><span style={categoryChip}>{o.category}</span></td>
                    <td style={tdStyle}>{o.quantity}</td>
                    <td style={{ ...tdStyle, color: "#6366f1", fontWeight: 700 }}>${Number(o.total).toFixed(2)}</td>
                    <td style={tdStyle}>{o.orderDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Order Modal */}
      {showModal && selectedProduct && (
        <div style={overlay}>
          <div style={modal}>
            <div style={modalHeader}>
              <h2 style={{ margin: 0, fontSize: 20, color: "var(--text-main, #f1f5f9)" }}>Place Order</h2>
              <button onClick={() => setShowModal(false)} style={closeBtn}>✕</button>
            </div>

            <div style={productSummary}>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 16, color: "var(--text-main, #f1f5f9)" }}>{selectedProduct.name}</p>
                <p style={{ margin: "4px 0 0", color: "#94a3b8", fontSize: 13 }}>{selectedProduct.category} · {selectedProduct.stock} units available</p>
              </div>
              <p style={{ margin: 0, fontWeight: 800, fontSize: 20, color: "#6366f1" }}>${Number(selectedProduct.price).toFixed(2)}</p>
            </div>

            {formError && <div style={formErrBox}>{formError}</div>}

            <form onSubmit={submitOrder} style={formLayout}>
              <div style={formGroup}>
                <label style={labelStyle}>Your Name</label>
                <input name="name" value={formData.name} onChange={handleChange} required style={inputStyle} />
              </div>
              <div style={formGroup}>
                <label style={labelStyle}>Delivery Address</label>
                <input name="address" value={formData.address} onChange={handleChange} required placeholder="e.g. 123 Main St, Colombo" style={inputStyle} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={formGroup}>
                  <label style={labelStyle}>Quantity</label>
                  <input name="quantity" type="number" min="1" max={selectedProduct.stock} value={formData.quantity} onChange={handleChange} required style={inputStyle} />
                </div>
                <div style={formGroup}>
                  <label style={labelStyle}>Order Date</label>
                  <input name="orderDate" type="date" min={today} value={formData.orderDate} onChange={handleChange} style={inputStyle} />
                </div>
              </div>
              <div style={totalPreview}>
                <span style={{ color: "#94a3b8" }}>Estimated Total:</span>
                <span style={{ fontWeight: 800, fontSize: 18, color: "#6366f1" }}>
                  ${(Number(formData.quantity || 0) * Number(selectedProduct.price)).toFixed(2)}
                </span>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button type="submit" style={submitBtn}>Confirm Order</button>
                <button type="button" onClick={() => setShowModal(false)} style={cancelBtn}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Styles
const pageWrapper = {
  padding: "32px",
  minHeight: "100vh",
  fontFamily: "'Plus Jakarta Sans', sans-serif",
};

const headerCard = {
  background: "var(--bg-card, rgba(19,26,44,0.8))",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 20,
  padding: "28px 32px",
  marginBottom: 24,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 20,
};

const welcomeBadge = {
  display: "inline-block",
  padding: "4px 12px",
  borderRadius: 999,
  background: "rgba(99,102,241,0.12)",
  color: "#818cf8",
  fontSize: 11,
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  marginBottom: 8,
};

const pageTitle = {
  margin: "0 0 4px",
  fontSize: 26,
  fontWeight: 800,
  color: "var(--text-main, #f1f5f9)",
};

const pageSubtitle = {
  margin: 0,
  fontSize: 14,
  color: "#94a3b8",
};

const statsRow = {
  display: "flex",
  gap: 24,
};

const statBox = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 2,
};

const statNum = {
  fontSize: 28,
  fontWeight: 800,
  color: "#eab308",
  lineHeight: 1,
};

const statLabel = {
  fontSize: 11,
  color: "#64748b",
  fontWeight: 500,
};

const successToast = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  background: "rgba(34,197,94,0.12)",
  border: "1px solid rgba(34,197,94,0.25)",
  borderRadius: 12,
  padding: "12px 18px",
  color: "#22c55e",
  fontSize: 14,
  fontWeight: 600,
  marginBottom: 20,
};

const tabRow = {
  display: "flex",
  gap: 8,
  marginBottom: 20,
};

const baseTab = {
  padding: "9px 20px",
  borderRadius: 10,
  border: "1px solid transparent",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
  display: "flex",
  alignItems: "center",
  gap: 8,
};

const activeTabBtn = {
  ...baseTab,
  background: "rgba(99,102,241,0.15)",
  border: "1px solid rgba(99,102,241,0.3)",
  color: "#818cf8",
};

const tabBtn = {
  ...baseTab,
  background: "transparent",
  border: "1px solid rgba(255,255,255,0.07)",
  color: "#64748b",
};

const tabBadge = {
  background: "#6366f1",
  color: "white",
  borderRadius: 999,
  fontSize: 10,
  fontWeight: 700,
  padding: "1px 6px",
};

const searchRow = {
  display: "flex",
  alignItems: "center",
  gap: 16,
  marginBottom: 20,
};

const searchInput = {
  flex: 1,
  padding: "12px 18px",
  borderRadius: 12,
  border: "1px solid rgba(255,255,255,0.08)",
  background: "rgba(15,23,42,0.6)",
  color: "var(--text-main, #f1f5f9)",
  outline: "none",
  fontSize: 14,
};

const resultCount = {
  color: "#64748b",
  fontSize: 13,
  fontWeight: 500,
  whiteSpace: "nowrap",
};

const productGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
  gap: 20,
};

const productCard = {
  background: "var(--bg-card, rgba(19,26,44,0.8))",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 16,
  padding: "22px",
  display: "flex",
  flexDirection: "column",
  gap: 12,
};

const cardTop = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const categoryChip = {
  padding: "3px 10px",
  borderRadius: 20,
  fontSize: 11,
  fontWeight: 700,
  background: "rgba(99,102,241,0.12)",
  color: "#818cf8",
};

const stockChip = {
  padding: "3px 10px",
  borderRadius: 20,
  fontSize: 11,
  fontWeight: 700,
};

const productName = {
  margin: 0,
  fontSize: 16,
  fontWeight: 700,
  color: "var(--text-main, #f1f5f9)",
};

const productPrice = {
  margin: 0,
  fontSize: 22,
  fontWeight: 800,
  color: "#6366f1",
};

const orderBtn = {
  padding: "10px",
  background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
  color: "white",
  border: "none",
  borderRadius: 10,
  cursor: "pointer",
  fontWeight: 700,
  fontSize: 14,
};

const orderBtnDisabled = {
  ...orderBtn,
  background: "rgba(255,255,255,0.05)",
  color: "#475569",
  cursor: "not-allowed",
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

const emptyMsg = {
  gridColumn: "1/-1",
  textAlign: "center",
  padding: "40px",
  color: "#64748b",
  fontSize: 14,
};

const tableWrapper = {
  background: "var(--bg-card, rgba(19,26,44,0.8))",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 16,
  overflow: "hidden",
};

const tableStyle = { width: "100%", borderCollapse: "collapse" };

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
  color: "var(--text-main, #e2e8f0)",
  borderBottom: "1px solid rgba(255,255,255,0.04)",
};

// Modal
const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.5)",
  backdropFilter: "blur(4px)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
};

const modal = {
  background: "var(--bg-card, #131a2c)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 20,
  padding: "32px",
  width: 480,
  maxWidth: "95vw",
  boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
};

const modalHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 20,
};

const closeBtn = {
  background: "transparent",
  border: "none",
  color: "#64748b",
  cursor: "pointer",
  fontSize: 18,
};

const productSummary = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  background: "rgba(99,102,241,0.08)",
  border: "1px solid rgba(99,102,241,0.15)",
  borderRadius: 12,
  padding: "14px 18px",
  marginBottom: 20,
};

const formErrBox = {
  background: "rgba(239,68,68,0.1)",
  border: "1px solid rgba(239,68,68,0.2)",
  borderRadius: 10,
  padding: "10px 14px",
  color: "#f87171",
  fontSize: 13,
  marginBottom: 12,
};

const formLayout = { display: "flex", flexDirection: "column", gap: 14 };
const formGroup = { display: "flex", flexDirection: "column", gap: 6 };

const labelStyle = {
  fontSize: 13,
  fontWeight: 600,
  color: "#94a3b8",
};

const inputStyle = {
  padding: "12px 14px",
  borderRadius: 10,
  border: "1px solid rgba(255,255,255,0.08)",
  background: "rgba(15,23,42,0.6)",
  color: "var(--text-main, #f1f5f9)",
  outline: "none",
  fontSize: 14,
};

const totalPreview = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  background: "rgba(99,102,241,0.06)",
  borderRadius: 10,
  padding: "12px 16px",
};

const submitBtn = {
  flex: 1,
  padding: "13px",
  background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
  color: "white",
  border: "none",
  borderRadius: 12,
  cursor: "pointer",
  fontWeight: 700,
  fontSize: 15,
};

const cancelBtn = {
  flex: 1,
  padding: "13px",
  background: "transparent",
  border: "1px solid rgba(255,255,255,0.08)",
  color: "#94a3b8",
  borderRadius: 12,
  cursor: "pointer",
  fontWeight: 600,
  fontSize: 15,
};

export default UserDashboard;
