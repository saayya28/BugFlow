
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = require("./config/db");
const bugRoutes = require("./routes/bugRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "BugFlow API is running",
        database: mongoose.connection.readyState === 1
            ? "Connected"
            : "Disconnected"
    });
});

// Bug management APIs
app.use("/api/bugs", bugRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Handle middleware errors
app.use((err, req, res, next) => {
    const status = err.status === 400 ? 400 :
        err.status === 413 ? 413 : 500;

    res.status(status).json({
        success: false,
        message: status === 400 ? "Invalid JSON request" :
            status === 413 ? "Request too large" :
            "Internal server error"
    });
});

const PORT = process.env.PORT || 5000;

// Connect database before starting server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`BugFlow server running on port ${PORT}`);
    });
};

startServer();
