
const mongoose = require("mongoose");
const User = require("../models/user");
const Transaction = require("../models/transaction");
const bcrypt = require("bcryptjs");

//@desc send money from one user to another
//@route POST/api/transactions/send
//@access Private

// Send Money
const sendMoney = async (req, res) => {
    const { receiverId, amount, mpin } = req.body;
    const senderId = req.user._id;

    // Validate input
    if (
        (!mongoose.isValidObjectId(receiverId) && typeof receiverId !== "string") ||
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        typeof mpin !== "string"
    ) {
        return res.status(400).json({
            message: "Invalid transaction details"
        });
    }

    if (mongoose.isValidObjectId(receiverId) && senderId.toString() === receiverId) {
        return res.status(400).json({
            message: "Cannot send money to yourself"
        });
    }

    const session = await mongoose.startSession();

    try {
        let transaction;

        await session.withTransaction(async () => {

            const sender = await User.findById(senderId)
                .select("+mpin")
                .session(session);

            const receiver = mongoose.isValidObjectId(receiverId)
                ? await User.findById(receiverId).session(session)
                : await User.findOne({ upiID: receiverId.trim() }).session(session);

            if (!sender || !receiver) {
                throw Object.assign(
                    new Error("User not found"),
                    { status: 404 }
                );
            }

            if (senderId.toString() === receiver._id.toString()) {
                throw Object.assign(
                    new Error("Cannot send money to yourself"),
                    { status: 400 }
                );
            }

            // Verify MPIN
            if (
                !sender.mpin ||
                !(await bcrypt.compare(mpin, sender.mpin))
            ) {
                throw Object.assign(
                    new Error("Invalid MPIN"),
                    { status: 401 }
                );
            }

            // Check balance and debit sender
            const updatedSender = await User.findOneAndUpdate(
                {
                    _id: senderId,
                    balance: { $gte: amount }
                },
                {
                    $inc: { balance: -amount }
                },
                { new: true, session }
            );

            if (!updatedSender) {
                throw Object.assign(
                    new Error("Insufficient balance"),
                    { status: 400 }
                );
            }

            // Credit receiver
            await User.updateOne(
                { _id: receiver._id },
                { $inc: { balance: amount } },
                { session }
            );

            // Create transaction record
            const records = await Transaction.create(
                [{
                    sender: senderId,
                    receiver: receiver._id,
                    amount,
                    status: "success"
                }],
                { session }
            );

            transaction = records[0];
        });

        return res.status(201).json({
            success: true,
            message: "Money transferred successfully",
            transaction
        });

    } catch (error) {
        return res.status(error.status || 500).json({
            success: false,
            message: error.status
                ? error.message
                : "Transaction failed"
        });

    } finally {
        await session.endSession();
    }
};


// Get Transaction History
const getTransactions = async (req, res) => {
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
            message: "Failed to fetch transactions"
        });
    }
};


// Get Transaction By ID
const getTransactionById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid transaction ID"
            });
        }

        const transaction = await Transaction.findOne({
            _id: id,
            $or: [
                { sender: userId },
                { receiver: userId }
            ]
        })
            .populate("sender", "name")
            .populate("receiver", "name");

        if (!transaction) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        return res.status(200).json({
            success: true,
            transaction
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch transaction"
        });
    } 
};


module.exports = {
    sendMoney,
    getTransactions,
    getTransactionById
};
