// server.js
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRouter = require("./routes/auth");
const vehiclesRouter = require("./routes/vehicles");
const fuelRouter = require("./routes/fuel");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/vehicles", vehiclesRouter);
app.use("/api/fuel", fuelRouter);

console.log(typeof authRouter, typeof vehiclesRouter, typeof fuelRouter);

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/fuelTracker")
  .then(() =>
    app.listen(process.env.PORT || 5000, () =>
      console.log("Server running on 5000")
    )
  )
  .catch((err) => console.log(err));