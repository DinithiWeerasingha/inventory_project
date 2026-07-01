const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const Alert = require("../models/Alert");

const LOW_STOCK_THRESHOLD = 10;

// Helper: upsert a low-stock alert for a product
async function checkAndCreateAlert(product) {
  if (product.stock <= LOW_STOCK_THRESHOLD) {
    // Update existing pending alert or create a new one
    await Alert.findOneAndUpdate(
      { productId: product._id, status: "pending" },
      {
        productId: product._id,
        productName: product.name,
        category: product.category,
        stock: product.stock,
        status: "pending",
      },
      { upsert: true, new: true }
    );
  } else {
    // Stock is back above threshold — remove any pending alert
    await Alert.deleteMany({ productId: product._id, status: "pending" });
  }
}

// GET LOW STOCK (stock <= 10)
router.get("/low-stock", async (req, res) => {
  try {
    const products = await Product.find({ stock: { $lte: LOW_STOCK_THRESHOLD } }).sort({ stock: 1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET ALL
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CREATE
router.post("/", async (req, res) => {
  try {
    const { name, category, price, stock } = req.body;
    const newProduct = new Product({
      name,
      category,
      price: Number(price),
      stock: Number(stock),
    });
    const saved = await newProduct.save();
    await checkAndCreateAlert(saved);
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const { name, category, price, stock } = req.body;
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { name, category, price: Number(price), stock: Number(stock) },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Product not found" });
    await checkAndCreateAlert(updated);
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Product not found" });
    // Clean up any alerts for this product
    await Alert.deleteMany({ productId: req.params.id });
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
