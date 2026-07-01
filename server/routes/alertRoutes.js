const express = require("express");
const router = express.Router();
const Alert = require("../models/Alert");

// GET ALL ALERTS (admin)
router.get("/", async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET PENDING COUNT
router.get("/count", async (req, res) => {
  try {
    const count = await Alert.countDocuments({ status: "pending" });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// MARK AS NOTIFIED
router.put("/:id/notify", async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { status: "notified", notifiedAt: new Date() },
      { new: true }
    );
    if (!alert) return res.status(404).json({ message: "Alert not found" });
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE ALERT
router.delete("/:id", async (req, res) => {
  try {
    await Alert.findByIdAndDelete(req.params.id);
    res.json({ message: "Alert dismissed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
