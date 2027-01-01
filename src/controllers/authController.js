
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: "30d" }
    );
};


// Register User
const registerUser = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        // Check missing fields
        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        // Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // Check if user already exists
        const userExist = await User.findOne({
            $or: [
                { email: normalizedEmail },
                { phone }
            ]
        });

        if (userExist) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        // Validate password
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Generate UPI ID
        const upiId = `${normalizedEmail.split("@")[0]}@phonepe`;

        // Check UPI ID availability
        const upiExist = await User.findOne({ upiID: upiId });

        if (upiExist) {
            return res.status(409).json({
                message: "UPI ID already exists"
            });
        }

        // Create new user
        const user = await User.create({
            name,
            email: normalizedEmail,
            phone,
            password: hashedPassword,
            upiID: upiId
        });

        return res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            upiId: user.upiID,
            upiID: user.upiID,
            balance: user.balance,
            hasmpinset: !!user.mpin,
            token: generateToken(user._id)
        });

    } catch (error) {
        console.error(error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "User or UPI ID already exists"
            });
        }

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// Login User
const loginUser = async (req, res) => {
    try {
        const { emailorPhone, password } = req.body;

        // Check missing fields
        if (
            typeof emailorPhone !== "string" ||
            !emailorPhone.trim() ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                message: "Please provide email/phone and password"
            });
        }

        // Find user by email or phone
        const user = await User.findOne({
            $or: [
                { email: emailorPhone.trim().toLowerCase() },
                { phone: emailorPhone.trim() }
            ]
        }).select("+password +mpin");

        // Verify user and password
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        return res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            upiId: user.upiID,
            upiID: user.upiID,
            balance: user.balance,
            hasmpinset: !!user.mpin,
            token: generateToken(user._id)
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// Setup MPIN
const setupmpin = async (req, res) => {

    // #swagger.security = [{ "Bearer": [] }]

    try {
        const { mpin } = req.body;

        // Validate 4-digit MPIN
        if (typeof mpin !== "string" || !/^\d{4}$/.test(mpin)) {
            return res.status(400).json({
                message: "Please provide a valid 4-digit MPIN"
            });
        }

        // Hash MPIN
        const salt = await bcrypt.genSalt(10);
        const hashedmpin = await bcrypt.hash(mpin, salt);

        // Set MPIN only if not already configured
        const user = await User.findOneAndUpdate(
            { _id: req.user._id, $or: [{ mpin: null }, { mpin: { $exists: false } }] },
            { mpin: hashedmpin },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(400).json({
                message: "MPIN already set or user not found"
            });
        }

        return res.status(200).json({
            message: "MPIN set successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// Verify MPIN
const verifympin = async (req, res) => {

    // #swagger.security = [{ "Bearer": [] }]

    /* #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
            mpin: "1234"
        }
    } */

    try {
        const { mpin } = req.body || {};

        // Validate MPIN
        if (typeof mpin !== "string" || !/^\d{4}$/.test(mpin)) {
            return res.status(400).json({
                message: "Please provide a valid 4-digit MPIN"
            });
        }

        // Retrieve user and hashed MPIN
        const user = await User.findById(req.user._id)
            .select("+mpin");

        if (!user || !user.mpin) {
            return res.status(400).json({
                message: "MPIN not configured"
            });
        }

        // Compare entered MPIN with stored hash
        const isMatch = await bcrypt.compare(mpin, user.mpin);

        if (!isMatch) {
            return res.status(401).json({
                message: "Incorrect MPIN"
            });
        }

        return res.status(200).json({
            message: "MPIN verified successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// Get User Profile
const getUserProfile = async (req, res) => {

    // #swagger.security = [{ "Bearer": [] }]

    try {
        const user = await User.findById(req.user._id)
            .select("-password -mpin");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json(user);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// Export Controllers
module.exports = {
    registerUser,
    loginUser,
    setupmpin,
    getUserProfile,
    verifympin
};
