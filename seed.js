
require("dotenv").config();

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("./src/models/user");
const Transaction = require("./src/models/transaction");

async function seedDatabase() {
  try {
    if (!process.env.MONGO_URL) {
      throw new Error("MONGO_URL is not configured");
    }

    await mongoose.connect(process.env.MONGO_URL);
    console.log("Connected to MongoDB");

    // Delete existing data
    await Promise.all([
      Transaction.deleteMany({}),
      User.deleteMany({}),
    ]);

    // Hash password and MPIN
    const passwordHash = await bcrypt.hash("password123", 10);
    const mpinHash = await bcrypt.hash("1234", 10);

    // Create users
    const users = await User.insertMany([
      {
        name: "Anirudh Thakur",
        email: "anirudh@example.com",
        phone: "9876543210",
        password: passwordHash,
        mpin: mpinHash,
        role: "admin",
        upiID: "anirudh@upay",
        balance: 100000,
        isActive: true,
      },
      {
        name: "Priya Sharma",
        email: "priya@example.com",
        phone: "9876543211",
        password: passwordHash,
        mpin: mpinHash,
        role: "user",
        upiID: "priya@upay",
        balance: 75000,
        isActive: true,
      },
      {
        name: "Rahul Verma",
        email: "rahul@example.com",
        phone: "9876543212",
        password: passwordHash,
        mpin: mpinHash,
        role: "user",
        upiID: "rahul@upay",
        balance: 50000,
        isActive: true,
      },
    ]);

    const [anirudh, priya, rahul] = users;

    // Create sample transactions
    await Transaction.insertMany([
      {
        sender: anirudh._id,
        receiver: priya._id,
        amount: 12500,
        transactionType: "transfer",
        status: "success",
        description: "Dinner payment",
      },
      {
        sender: priya._id,
        receiver: rahul._id,
        amount: 2500,
        transactionType: "transfer",
        status: "success",
        description: "Movie tickets",
      },
      {
        sender: rahul._id,
        receiver: anirudh._id,
        amount: 5000,
        transactionType: "refund",
        status: "success",
        description: "Refund",
      },
    ]);

    console.log(`Seeded ${users.length} users and 3 transactions`);
  } catch (error) {
    console.error("Database seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
