const express = require("express");

const {
    getBalance,
    addMoney,
    getWalletHistory
} = require("../controllers/walletController");

const protect = require("../middleware/protect");

const router = express.Router();

// Check wallet balance
router.get("/balance", protect, getBalance);

// Add simulated money to wallet
router.post("/add-money", protect, addMoney);

// Get wallet history
router.get("/history", protect, getWalletHistory);

module.exports = router;