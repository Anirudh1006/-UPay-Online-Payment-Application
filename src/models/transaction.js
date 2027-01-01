
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
    {
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        receiver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isSafeInteger,
                message: "Amount must be an integer in paise"
            }
        },

        transactionType: {
            type: String,
            enum: ["transfer", "refund"],
            default: "transfer"
        },

        status: {
            type: String,
            enum: ["pending", "success", "failed"],
            default: "pending"
        },

        description: {
            type: String,
            trim: true,
            maxlength: 200,
            default: ""
        },

        transactionId: {
            type: String,
            unique: true,
            default: () => require("crypto").randomUUID()
        }
    },
    {
        timestamps: true
    }
);

// Indexes for faster transaction history
transactionSchema.index({ sender: 1, createdAt: -1 });
transactionSchema.index({ receiver: 1, createdAt: -1 });

module.exports = mongoose.model(
    "Transaction",
    transactionSchema
);
