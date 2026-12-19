const express = require("express");

const {
    getAllTransactions,
    getAllFraudAlerts,
    getAllComplaints
} = require("../controllers/adminController");

const authenticateToken = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/adminMiddleware");

const router = express.Router();


// ========================================
// ADMIN TRANSACTIONS
// GET /api/admin/transactions
// ========================================

router.get(
    "/transactions",
    authenticateToken,
    requireAdmin,
    getAllTransactions
);


// ========================================
// ADMIN FRAUD ALERTS
// GET /api/admin/fraud-alerts
// ========================================

router.get(
    "/fraud-alerts",
    authenticateToken,
    requireAdmin,
    getAllFraudAlerts
);


// ========================================
// ADMIN COMPLAINTS
// GET /api/admin/complaints
// ========================================

router.get(
    "/complaints",
    authenticateToken,
    requireAdmin,
    getAllComplaints
);


// ========================================
// TEST ADMIN ROUTE
// GET /api/admin/route-test
// ========================================

router.get(
    "/route-test",
    authenticateToken,
    requireAdmin,
    (req, res) => {
        res.json({
            message: "Admin routes are working",
            admin: {
                id: req.user.id,
                email: req.user.email,
                role: req.user.role
            }
        });
    }
);


module.exports = router;
