// Imports
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const errorHandler = require("./middleware/errorHandler.js");
const connectDB = require("./config/db.js");

const authRoutes = require("./routes/authRoutes.js");

require("dotenv").config();

// Express App
const app = express();

// Middlewares
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static Files
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", authRoutes);

// Error Handling
app.use(errorHandler);

// Server Configuration
const PORT = process.env.PORT;

// Start Server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`MyVeedu server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();