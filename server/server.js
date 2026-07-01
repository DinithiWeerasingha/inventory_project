const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
require("dotenv").config();

// Models
const User = require("./models/User");
const Product = require("./models/Product");
const Order = require("./models/Order");
const Supplier = require("./models/Supplier");
const Category = require("./models/Category");
const Feedback = require("./models/Feedback");

const Alert = require("./models/Alert");

// Routes
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const alertRoutes = require("./routes/alertRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Wire Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/feedback", feedbackRoutes);

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("Server Running");
});

// DATABASE CONNECTION & AUTO-SEEDING
mongoose.connect(process.env.MONGO_URI)
.then(async () => {
  console.log("MongoDB Connected to inventoryDB");

  // 1. Seed Admin User — always sync password so demo credentials stay valid
  const adminEmail = "admin@gmail.com";
  const hashedPassword = await bcrypt.hash("admin123", 10);
  await User.findOneAndUpdate(
    { email: adminEmail },
    { name: "Admin User", email: adminEmail, password: hashedPassword, role: "Admin" },
    { upsert: true, new: true }
  );
  console.log("Demo admin user ready: admin@gmail.com / admin123");

  // 1b. Seed Supplier User
  const supplierEmail = "supplier@gmail.com";
  const hashedSupplierPassword = await bcrypt.hash("supplier123", 10);
  await User.findOneAndUpdate(
    { email: supplierEmail },
    { name: "Demo Supplier", email: supplierEmail, password: hashedSupplierPassword, role: "Supplier" },
    { upsert: true, new: true }
  );
  console.log("Demo supplier user ready: supplier@gmail.com / supplier123");

  // 1c. Seed User (replacing Staff)
  const userEmail = "user@gmail.com";
  const hashedUserPassword = await bcrypt.hash("user123", 10);
  await User.findOneAndUpdate(
    { email: userEmail },
    { name: "Demo User", email: userEmail, password: hashedUserPassword, role: "User" },
    { upsert: true, new: true }
  );
  // Remove old staff seed if it exists
  await User.deleteOne({ email: "staff@gmail.com" });
  console.log("Demo user ready: user@gmail.com / user123");

  // 2. Seed Products
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany([
      { name: "Wireless Mouse", category: "Accessories", price: 29.99, stock: 24 },
      { name: "Gaming Keyboard", category: "Accessories", price: 79.99, stock: 18 },
      { name: "USB-C Hub", category: "Tech", price: 49.99, stock: 12 },
    ]);
    console.log("Products seeded successfully");
  }

  // 2b. Sync alerts for any existing low-stock products
  const lowStockProducts = await Product.find({ stock: { $lte: 10 } });
  for (const product of lowStockProducts) {
    await Alert.findOneAndUpdate(
      { productId: product._id, status: "pending" },
      { productId: product._id, productName: product.name, category: product.category, stock: product.stock, status: "pending" },
      { upsert: true, new: true }
    );
  }
  if (lowStockProducts.length > 0) {
    console.log(`${lowStockProducts.length} low-stock alert(s) synced`);
  }

  // 3. Seed Orders
  const orderCount = await Order.countDocuments();
  if (orderCount === 0) {
    await Order.insertMany([
      {
        name: "Arif Khan",
        address: "Main Street",
        productName: "Monitor",
        category: "Electronics",
        quantity: 2,
        total: 1000,
        orderDate: "2025-03-18",
      },
    ]);
    console.log("Orders seeded successfully");
  }

  // 4. Seed Suppliers
  const supplierCount = await Supplier.countDocuments();
  if (supplierCount === 0) {
    await Supplier.insertMany([
      {
        name: "John",
        email: "john@gmail.com",
        phone: "0771234567",
        address: "Main Street",
      },
    ]);
    console.log("Suppliers seeded successfully");
  }

  // 5. Seed Categories
  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    await Category.insertMany([
      { name: "Electronics", description: "Electronic Items" },
      { name: "Fashion", description: "Fashion Products" },
    ]);
    console.log("Categories seeded successfully");
  }

  // 6. Seed Feedback
  const feedbackCount = await Feedback.countDocuments();
  if (feedbackCount === 0) {
    await Feedback.insertMany([
      {
        user: "Jane Doe",
        email: "jane@gmail.com",
        category: "Bug Report",
        message: "The product page search field sometimes clears unexpectedly.",
        time: "2 hours ago",
      },
      {
        user: "Mark Lee",
        email: "mark@gmail.com",
        category: "Feature Request",
        message: "Please add CSV export for order reports.",
        time: "1 day ago",
      },
      {
        user: "Sara Kim",
        email: "sara@gmail.com",
        category: "UX",
        message: "The sidebar links feel crowded on smaller screens.",
        time: "3 days ago",
      },
    ]);
    console.log("Feedback seeded successfully");
  }
})
.catch((err) => console.log("Database connection error: ", err));

// SERVER PORT
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});