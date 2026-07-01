import React from "react";
import { useAuth } from "../context/AuthContext";
import AccessDenied from "../pages/AccessDenied";

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { role } = useAuth();

  if (!allowedRoles || allowedRoles.length === 0) {
    return children;
  }

  if (allowedRoles.includes(role)) {
    return children;
  }

  return <AccessDenied />;
}
