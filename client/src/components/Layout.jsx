import React from "react";
import Sidebar from "./Sidebar";

function Layout({ children }) {
  return (
    <div style={layoutStyle}>
      <Sidebar />
      <div style={contentStyle}>{children}</div>
    </div>
  );
}

const layoutStyle = {
  display: "flex",
  minHeight: "100vh",
  width: "100%",
  backgroundColor: "var(--bg-app)",
  transition: "background-color 0.3s ease, color 0.3s ease",
};

const contentStyle = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  overflowX: "hidden",
};

export default Layout;
