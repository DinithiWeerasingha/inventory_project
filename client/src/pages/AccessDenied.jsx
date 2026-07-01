import React from "react";
import { Link } from "react-router-dom";

export default function AccessDenied() {
  return (
    <div style={{ padding: 40 }}>
      <h1>Access Denied</h1>
      <p>You do not have permission to view this page.</p>
      <Link to="/dashboard" style={{ color: "#2563eb" }}>Go to Dashboard</Link>
    </div>
  );
}
