const express = require("express");
const FuelEntry = require("../models/FuelEntry");

const router = express.Router();
const Vehicle=require("../models/Vehicle");
const auth=require("../middleware/auth");
//const router=express.Router();
router.use(auth);

// Fuel entry add pannu
router.post("/", async (req, res) => {
  try {
    const { vehicleId, odometer } = req.body;

    // Intha vehicle-oda latest odometer-a edu
    const last = await FuelEntry.findOne({ vehicleId }).sort({ odometer: -1 });

    if (last && Number(odometer) <= last.odometer) {
      return res
        .status(400)
        .json({ message: `Odometer ${last.odometer}-ku mela irukkanum` });
    }

    const entry = await FuelEntry.create(req.body);
    res.status(201).json(entry);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


// Oru vehicle-oda fuel entries + mileage (km/l)
router.get("/:vehicleId", async (req, res) => {
  try {
    const owned=await Vehicle.findOne({_id:req.params.vehicleId,userId:req.user.id});
    if(!owned){
      return res.status(404).json({message:"vehicle illa"});
    }
    const entries = await FuelEntry.find({ vehicleId: req.params.vehicleId })
      .sort({ odometer: 1 });

    const result = entries.map((entry, i) => {
      const data = entry.toObject();
      const prev = entries[i - 1];

      // Mudhal entry-kku previous illa, so mileage null
      data.mileage = prev
        ? Math.round(((entry.odometer - prev.odometer) / entry.litres) * 100) / 100
        : null;

      return data;
    });

    res.json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
// Oru fuel entry delete pannu
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await FuelEntry.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Entry illa" });
    }
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
// Oru fuel entry edit pannu
router.put("/:id", async (req, res) => {
  try {
    const { odometer, litres, amount } = req.body;
    const updated = await FuelEntry.findByIdAndUpdate(
      req.params.id,
      { odometer, litres, amount },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Entry illa" });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
// Oru fuel entry edit pannu (odometer validation-oda)
router.put("/:id", async (req, res) => {
  try {
    const { odometer, litres, amount } = req.body;

    const current = await FuelEntry.findById(req.params.id);
    if (!current) {
      return res.status(404).json({ message: "Entry illa" });
    }

    // Same vehicle-oda, indha entry-a thavira, max odometer edu
    const other = await FuelEntry.findOne({
      vehicleId: current.vehicleId,
      _id: { $ne: current._id },
    }).sort({ odometer: -1 });

    if (other && Number(odometer) <= other.odometer) {
      return res
        .status(400)
        .json({ message: `Odometer ${other.odometer}-ku mela irukkanum` });
    }

    const updated = await FuelEntry.findByIdAndUpdate(
      req.params.id,
      { odometer, litres, amount },
      { new: true, runValidators: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;