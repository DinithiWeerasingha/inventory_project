import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [ordersCount, setOrdersCount] = useState(0);
  const [usersCount, setUsersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [prodRes, orderRes, userCountRes] = await Promise.all([
          axios.get("http://localhost:5000/api/products"),
          axios.get("http://localhost:5000/api/orders"),
          axios.get("http://localhost:5000/api/auth/users/count"),
        ]);
        setProducts(prodRes.data);
        setOrdersCount(orderRes.data.length);
        setUsersCount(userCountRes.data.count);
      } catch (err) {
        setError("Failed to fetch dashboard data.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const lowStockCount = products.filter((p) => p.stock <= 10).length;

  const dashboardCards = [
    {
      title: "Total Products",
      value: products.length,
      icon: "https://img.icons8.com/fluency/96/000000/warehouse.png",
    },
    {
      title: "Total Orders",
      value: ordersCount,
      icon: "https://img.icons8.com/fluency/96/000000/sale.png",
    },
    {
      title: "Low Stock Items",
      value: lowStockCount,
      icon: "https://img.icons8.com/fluency/96/000000/empty-box.png",
      warning: lowStockCount > 0,
    },
    {
      title: "Active Users",
      value: usersCount,
      icon: "https://img.icons8.com/fluency/96/000000/user-group-man-man.png",
    },
  ];

  const recentProducts = products.slice(0, 4).map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    stock: p.stock,
    price: `$${Number(p.price).toFixed(2)}`,
    image: p.name.toLowerCase().includes("keyboard")
      ? "https://img.icons8.com/fluency/96/000000/keyboard.png"
      : p.name.toLowerCase().includes("mouse")
      ? "https://img.icons8.com/fluency/96/000000/mouse.png"
      : p.name.toLowerCase().includes("hub")
      ? "https://img.icons8.com/fluency/96/000000/usb.png"
      : "https://img.icons8.com/fluency/96/000000/box.png",
  }));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div style={containerStyle}>
      <main style={{ maxWidth: 1200, margin: "0 auto", width: "100%", animation: "fadeIn 0.4s ease-out" }}>
        
        {/* Top Header Card */}
        <div style={topBarStyle}>
          <div>
            <span style={welcomeBadge}>Welcome back, {user?.name || "User"}</span>
            <h1 style={mainTitle}>Inventory Dashboard</h1>
            <p style={subtitleStyle}>
              Monitor real-time product stock levels, sales analytics, and database records.
            </p>
          </div>
          <button onClick={handleLogout} style={logoutButton}>
            Logout
          </button>
        </div>

        {/* Hero Section Grid */}
        <div style={heroGrid}>
          <div style={heroCard}>
            <div style={{ flex: 1 }}>
              <span style={badgeStyle}>Database Connected</span>
              <h2 style={{ margin: "12px 0 8px", fontSize: "22px", fontWeight: 700, color: "var(--text-main)" }}>
                Live Sync Active
              </h2>
              <p style={{ color: "var(--text-muted)", fontSize: "14px", lineHeight: 1.6 }}>
                All inventory listings, transaction logs, and user feedback records are synchronized directly to your MongoDB database.
              </p>
            </div>
            <img
              src="https://img.icons8.com/fluency/200/000000/stock.png"
              alt="Inventory overview"
              style={heroImage}
            />
          </div>

          <div style={cardGrid}>
            {dashboardCards.map((card) => (
              <div
                key={card.title}
                style={{
                  ...cardStyle,
                  borderColor: card.warning ? "var(--danger)" : "var(--border-color)",
                }}
              >
                <div style={cardHeader}>
                  <div>
                    <p style={cardLabel}>{card.title}</p>
                    <h1 style={{ margin: 0, fontSize: "28px", fontWeight: 800, color: card.warning ? "var(--danger)" : "var(--text-main)" }}>
                      {loading ? "..." : card.value}
                    </h1>
                  </div>
                  <img src={card.icon} alt={card.title} style={cardIcon} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Products Panel */}
        <div style={sectionStyle}>
          <div style={sectionHeader}>
            <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "var(--text-main)" }}>Recent Inventory Listings</h2>
            <Link to="/products" style={linkStyle}>
              View entire catalog →
            </Link>
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: 24, color: "var(--text-muted)" }}>Loading records...</div>
          ) : error ? (
            <div style={{ textAlign: "center", padding: 24, color: "var(--danger)" }}>{error}</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={tableHead}>Product Item</th>
                    <th style={tableHead}>Category</th>
                    <th style={tableHead}>Stock Levels</th>
                    <th style={tableHead}>Price (USD)</th>
                  </tr>
                </thead>
                <tbody>
                  {recentProducts.map((product) => (
                    <tr key={product.id} style={tableRow}>
                      <td style={productRow}>
                        <img src={product.image} alt={product.name} style={productImage} />
                        <span style={{ fontWeight: 600 }}>{product.name}</span>
                      </td>
                      <td style={tableData}>{product.category}</td>
                      <td style={tableData}>
                        <span
                          style={{
                            fontWeight: 700,
                            color: product.stock <= 10 ? "var(--danger)" : "var(--text-main)",
                          }}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td style={{ ...tableData, fontWeight: 700, color: "var(--primary)" }}>{product.price}</td>
                    </tr>
                  ))}
                  {recentProducts.length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ textAlign: "center", padding: 24, color: "var(--text-muted)" }}>
                        No inventory data in the database.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;

// Custom variables styles mapping
const containerStyle = {
  padding: "32px",
  minHeight: "100vh",
  transition: "all 0.3s ease",
};

const topBarStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 24,
  marginBottom: 32,
  backgroundColor: "var(--bg-card)",
  padding: "24px 32px",
  borderRadius: "20px",
  border: "1px solid var(--border-color)",
  boxShadow: "var(--shadow-md)",
};

const welcomeBadge = {
  display: "inline-block",
  marginBottom: 8,
  padding: "4px 10px",
  borderRadius: "999px",
  backgroundColor: "var(--primary-glow)",
  color: "var(--primary)",
  fontWeight: 700,
  fontSize: "11px",
  letterSpacing: "0.5px",
  textTransform: "uppercase",
};

const mainTitle = {
  margin: 0,
  fontSize: "28px",
  fontWeight: 800,
  color: "var(--text-main)",
};

const subtitleStyle = {
  margin: "6px 0 0",
  color: "var(--text-muted)",
  fontSize: "14px",
  lineHeight: 1.5,
};

const logoutButton = {
  padding: "12px 20px",
  backgroundColor: "rgba(239, 68, 68, 0.1)",
  color: "var(--danger)",
  border: "1px solid rgba(239, 68, 68, 0.2)",
  borderRadius: "12px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "14px",
  transition: "all 0.2s",
};

const heroGrid = {
  display: "grid",
  gridTemplateColumns: "1.3fr 1fr",
  gap: 24,
  marginBottom: 32,
};

const heroCard = {
  backgroundColor: "var(--bg-card)",
  borderRadius: "24px",
  padding: "32px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 20,
  border: "1px solid var(--border-color)",
  boxShadow: "var(--shadow-md)",
};

const badgeStyle = {
  display: "inline-block",
  padding: "4px 10px",
  borderRadius: "999px",
  backgroundColor: "rgba(16, 185, 129, 0.1)",
  color: "var(--success)",
  fontWeight: 700,
  fontSize: "11px",
  letterSpacing: "0.5px",
  textTransform: "uppercase",
};

const heroImage = {
  width: 130,
  height: "auto",
};

const cardGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(2, 1fr)",
  gap: 16,
};

const cardStyle = {
  backgroundColor: "var(--bg-card)",
  padding: "20px",
  borderRadius: "16px",
  border: "1px solid var(--border-color)",
  boxShadow: "var(--shadow-md)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  transition: "all 0.3s ease",
};

const cardHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 12,
};

const cardLabel = {
  margin: "0 0 4px",
  color: "var(--text-muted)",
  fontSize: "13px",
  fontWeight: 600,
};

const cardIcon = {
  width: 44,
  height: 44,
};

const sectionStyle = {
  backgroundColor: "var(--bg-card)",
  padding: "32px",
  borderRadius: "20px",
  border: "1px solid var(--border-color)",
  boxShadow: "var(--shadow-md)",
};

const sectionHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 20,
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
};

const tableHead = {
  borderBottom: "1px solid var(--border-color)",
  padding: "12px 16px",
  textAlign: "left",
  color: "var(--text-muted)",
  fontWeight: 600,
  fontSize: "13px",
};

const tableRow = {
  borderBottom: "1px solid var(--border-color)",
  transition: "background 0.2s",
};

const tableData = {
  padding: "16px",
  fontSize: "14px",
  color: "var(--text-main)",
};

const productRow = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "12px 16px",
  color: "var(--text-main)",
  fontSize: "14px",
};

const productImage = {
  width: 36,
  height: 36,
  borderRadius: "8px",
};

const linkStyle = {
  color: "var(--primary)",
  textDecoration: "none",
  fontWeight: 600,
  fontSize: "14px",
};