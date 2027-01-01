const express = require("express");

const {
    sendMoney,
    getTransactions,
    getTransactionById
} = require("../controllers/transactionController");

const protect = require("../middleware/protect");

const router = express.Router();

// Send money
router.post("/send", protect, sendMoney);

// Get logged-in user's transaction history
router.get("/history", protect, getTransactions);

// Get a specific transaction
router.get("/:id", protect, getTransactionById);

module.exports = router;