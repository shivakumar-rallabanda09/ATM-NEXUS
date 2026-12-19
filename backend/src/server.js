
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const db = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const adminRoutes = require("./routes/adminRoutes");

const authenticateToken = require("./middleware/authMiddleware");
const requireAdmin = require("./middleware/adminMiddleware");

const app = express();

// ========================================
// MIDDLEWARE
// ========================================

app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

// ========================================
// ROOT ROUTE
// ========================================

app.get("/", (req, res) => {
    res.json({
        message: "ATM NEXUS Backend API",
        status: "running"
    });
});

// ========================================
// DATABASE TEST ROUTE
// ========================================

app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS result");

        res.json({
            message: "MySQL connection successful",
            status: "success",
            database: process.env.DB_NAME,
            result: rows
        });
    } catch (error) {
        console.error("Database test failed:", error.message);

        res.status(500).json({
            message: "MySQL connection failed",
            status: "error"
        });
    }
});

// ========================================
// AUTH ROUTES
// ========================================

app.use("/api/auth", authRoutes);

// ========================================
// TRANSACTION ROUTES
// ========================================

app.use("/api/transactions", transactionRoutes);

// ========================================
// COMPLAINT ROUTES
// ========================================

app.use("/api/complaints", complaintRoutes);

// ========================================
// ADMIN ROUTES
// ========================================

app.use("/api/admin", adminRoutes);

// ========================================
// PROTECTED TEST ROUTE
// ========================================

app.get(
    "/api/protected",
    authenticateToken,
    (req, res) => {
        res.json({
            message: "Protected route accessed successfully",
            user: req.user
        });
    }
);

// ========================================
// ADMIN TEST ROUTE
// ========================================

app.get(
    "/api/admin/test",
    authenticateToken,
    requireAdmin,
    (req, res) => {
        res.json({
            message: "Admin access successful",
            admin: req.user
        });
    }
);

// ========================================
// 404 HANDLER
// ========================================

app.use((req, res) => {
    res.status(404).json({
        message: "API endpoint not found"
    });
});

// ========================================
// ERROR HANDLER
// ========================================

app.use((err, req, res, next) => {
    console.error("Server error:", err);

    res.status(500).json({
        message: "Internal server error"
    });
});

// ========================================
// START SERVER
// ========================================

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, () => {
    console.log(
        `ATM NEXUS Backend running on http://localhost:${PORT}`
    );
});

// Graceful shutdown

process.on("SIGINT", () => {
    server.close(async () => {
        try {
            await db.end();
        } catch (error) {
            console.error("Database pool shutdown failed.");
        }

        process.exit(0);
    });
});
