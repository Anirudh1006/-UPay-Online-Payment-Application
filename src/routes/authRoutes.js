const express = require("express");

const {
    registerUser,
    loginUser,
    setupmpin,
    getUserProfile,
    verifympin
} = require("../controllers/authController");

const protect = require("../middleware/protect");

const router = express.Router();

// Authentication routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// MPIN routes
router.post("/set-mpin", protect, setupmpin);
router.post("/verify-mpin", protect, verifympin);

// Profile route
router.post("/profile", protect, getUserProfile);

module.exports = router; 
