require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const authRoutes = require("./src/routes/authRoutes");
const connectDB = require("./src/config/db");
const swaggerUi = require("swagger-ui-express");
const walletRoutes = require("./src/routes/walletRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(express.static(path.join(__dirname, "frontend")));

// Database connection
connectDB();

// Swagger configuration
let swaggerDocument = {};

try {
    swaggerDocument = require("./swagger-output.json");

    app.use(
        "/api-docs",
        swaggerUi.serve,
        swaggerUi.setup(swaggerDocument)
    );
} catch (error) {
    console.log("Swagger documentation not found");
}

// Routes  
app.get("/", (req, res) => {
    res.send("PhonePay backend is running!");
});

app.use("/api/auth", authRoutes);
app.use("/api/transactions", require("./src/routes/transactionRoutes"));
app.use("/api/wallet", walletRoutes);


// Start server
const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
    console.log(`Swagger Docs URL: http://localhost:${port}/api-docs`);
});