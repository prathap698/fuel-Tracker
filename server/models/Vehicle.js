// models/Vehicle.js
const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema({
  userId:{type:mongoose.Schema.Types.ObjectId,ref:"user"},
  name: { type: String, required: true },
  fuelType: { type: String, enum: ["petrol", "diesel", "ev"], default: "petrol" },
  startOdometer: { type: Number, required: true },
  claimedMileage: { type: Number },
});

module.exports = mongoose.model("Vehicle", vehicleSchema);