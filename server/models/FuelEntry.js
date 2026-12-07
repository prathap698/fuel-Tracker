const mongoose = require("mongoose");

const fuelEntrySchema = new mongoose.Schema({
  vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
  date: { type: Date, default: Date.now },
  odometer: { type: Number, required: true },
  litres: { type: Number, required: true },
  amount: { type: Number, required: true },
});

module.exports = mongoose.model("FuelEntry", fuelEntrySchema);