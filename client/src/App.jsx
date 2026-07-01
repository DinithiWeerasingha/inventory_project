import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Suppliers from "./pages/Suppliers";
import Orders from "./pages/Orders";
import Feedback from "./pages/feedback";
import LowStockProducts from "./pages/LowStockProducts";
import Alerts from "./pages/Alerts";
import UserDashboard from "./pages/UserDashboard";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Login />}
        />

        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["Admin","Staff"]}><Layout><Dashboard /></Layout></ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute allowedRoles={["Admin","Staff"]}><Layout><Products /></Layout></ProtectedRoute>} />
        <Route path="/suppliers" element={<ProtectedRoute allowedRoles={["Admin","Staff"]}><Layout><Suppliers /></Layout></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute allowedRoles={["Admin","Staff"]}><Layout><Orders /></Layout></ProtectedRoute>} />
        <Route path="/feedback" element={<ProtectedRoute allowedRoles={["Admin","Staff","User"]}><Layout><Feedback /></Layout></ProtectedRoute>} />
        <Route path="/low-stock" element={<ProtectedRoute allowedRoles={["Admin","Staff","Supplier"]}><Layout><LowStockProducts /></Layout></ProtectedRoute>} />
        <Route path="/alerts" element={<ProtectedRoute allowedRoles={["Admin"]}><Layout><Alerts /></Layout></ProtectedRoute>} />
        <Route path="/user-dashboard" element={<ProtectedRoute allowedRoles={["User"]}><Layout><UserDashboard /></Layout></ProtectedRoute>} />

      </Routes>

    </BrowserRouter>

  );

}

export default App;