
const User = require("../models/user");
const Transaction = require("../models/transaction");

//@desc send money from one user to another
//@route POST/api/transactions/send
//@access Private

// Get Wallet Balance
const getBalance = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select("balance");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            balance: user.balance,
            balanceInRupees: user.balance / 100
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch wallet balance"
        });
    }
};


// Add Simulated Money
const addMoney = async (req, res) => {
    try {
        // Only allow simulated funding in development
        if (process.env.NODE_ENV !== "development") {
            return res.status(403).json({
                message: "Simulated funding is disabled"
            });
        }

        const { amount } = req.body;

        // Validate amount in paise
        if (!Number.isSafeInteger(amount) || amount <= 0) {
            return res.status(400).json({
                message: "Enter a valid amount"
            });
        }

        // Maximum simulated top-up: Rs. 10,000
        if (amount > 1000000) {
            return res.status(400).json({
                message: "Maximum top-up is Rs. 10,000"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $inc: { balance: amount } },
            { new: true }
        ).select("balance");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Simulated money added successfully",
            amountAdded: amount,
            balance: user.balance,
            balanceInRupees: user.balance / 100
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to add money"
        });
    }
};


// Get Wallet Transaction History
const getWalletHistory = async (req, res) => {
    try {
        const userId = req.user._id;

        const transactions = await Transaction.find({
            $or: [
                { sender: userId },
                { receiver: userId }
            ]
        })
            .populate("sender", "name")
            .populate("receiver", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: transactions.length,
            transactions
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch wallet history"
        });
    }
};


module.exports = {
    getBalance,
    addMoney,
    getWalletHistory
};
