const express = require("express");
const Vehicle = require("../models/Vehicle");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth); // indha route-la irukka ellaa API-kkum login venum

// Ennoda vehicles-a mattum edu
router.get("/", async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ userId: req.user.id }).sort({ _id: 1 });
    res.json(vehicles);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Puthu vehicle add pannu (userId auto-a serum)
router.post("/", async (req, res) => {
  try {
    const vehicle = await Vehicle.create({ ...req.body, userId: req.user.id });
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;