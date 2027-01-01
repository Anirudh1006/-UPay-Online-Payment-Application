const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transaction.routes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/transactions", transactionRoutes);

// Routes
app.use("/api/auth", authRoutes);

module.exports = app;