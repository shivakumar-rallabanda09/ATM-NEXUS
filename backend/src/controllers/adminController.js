const db = require("../config/db");


// ========================================
// GET ALL TRANSACTIONS
// ========================================

const getAllTransactions = async (req, res) => {
    try {

        const [transactions] = await db.query(`
            SELECT
                t.id,
                t.user_id,
                u.name AS user_name,
                u.email AS user_email,
                t.amount,
                t.atm_location,
                t.transaction_time,
                t.transaction_type,
                t.status,
                t.fraud_score
            FROM transactions t
            JOIN users u
                ON t.user_id = u.id
            ORDER BY t.transaction_time DESC
        `);

        res.json({
            message: "All transactions retrieved successfully",
            count: transactions.length,
            transactions
        });

    } catch (error) {

        console.error("Admin transaction retrieval error:", error);

        res.status(500).json({
            message: "Failed to retrieve transactions",
            error: error.message
        });
    }
};


// ========================================
// GET ALL FRAUD ALERTS
// ========================================

const getAllFraudAlerts = async (req, res) => {
    try {

        const [alerts] = await db.query(`
            SELECT
                fa.id,
                fa.transaction_id,
                fa.user_id,
                u.name AS user_name,
                u.email AS user_email,
                fa.fraud_score,
                fa.risk_level,
                fa.alert_message,
                fa.status,
                fa.created_at
            FROM fraud_alerts fa
            JOIN users u
                ON fa.user_id = u.id
            ORDER BY fa.created_at DESC
        `);

        res.json({
            message: "Fraud alerts retrieved successfully",
            count: alerts.length,
            alerts
        });

    } catch (error) {

        console.error("Admin fraud alert retrieval error:", error);

        res.status(500).json({
            message: "Failed to retrieve fraud alerts",
            error: error.message
        });
    }
};


// ========================================
// GET ALL COMPLAINTS
// ========================================

const getAllComplaints = async (req, res) => {
    try {

        const [complaints] = await db.query(`
            SELECT
                c.id,
                c.user_id,
                u.name AS user_name,
                u.email AS user_email,
                c.transaction_id,
                c.complaint_type,
                c.description,
                c.evidence,
                c.status,
                c.created_at
            FROM complaints c
            JOIN users u
                ON c.user_id = u.id
            ORDER BY c.created_at DESC
        `);

        res.json({
            message: "All complaints retrieved successfully",
            count: complaints.length,
            complaints
        });

    } catch (error) {

        console.error("Admin complaint retrieval error:", error);

        res.status(500).json({
            message: "Failed to retrieve complaints",
            error: error.message
        });
    }
};


// ========================================
// UPDATE FRAUD ALERT STATUS
// ========================================

const updateFraudAlertStatus = async (req, res) => {
    try {

        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "OPEN",
            "RESOLVED",
            "DISMISSED"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid fraud alert status",
                allowedStatuses
            });
        }

        const [result] = await db.query(
            `
            UPDATE fraud_alerts
            SET status = ?
            WHERE id = ?
            `,
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Fraud alert not found"
            });
        }

        const [alerts] = await db.query(
            `
            SELECT
                id,
                transaction_id,
                user_id,
                fraud_score,
                risk_level,
                alert_message,
                status,
                created_at
            FROM fraud_alerts
            WHERE id = ?
            `,
            [id]
        );

        res.json({
            message: "Fraud alert status updated successfully",
            alert: alerts[0]
        });

    } catch (error) {

        console.error("Fraud alert status update error:", error);

        res.status(500).json({
            message: "Failed to update fraud alert status",
            error: error.message
        });
    }
};


// ========================================
// UPDATE COMPLAINT STATUS
// ========================================

const updateComplaintStatus = async (req, res) => {
    try {

        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "PENDING",
            "IN_PROGRESS",
            "RESOLVED",
            "REJECTED"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid complaint status",
                allowedStatuses
            });
        }

        const [result] = await db.query(
            `
            UPDATE complaints
            SET status = ?
            WHERE id = ?
            `,
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Complaint not found"
            });
        }

        const [complaints] = await db.query(
            `
            SELECT
                id,
                user_id,
                transaction_id,
                complaint_type,
                description,
                evidence,
                status,
                created_at
            FROM complaints
            WHERE id = ?
            `,
            [id]
        );

        res.json({
            message: "Complaint status updated successfully",
            complaint: complaints[0]
        });

    } catch (error) {

        console.error("Complaint status update error:", error);

        res.status(500).json({
            message: "Failed to update complaint status",
            error: error.message
        });
    }
};


// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
    getAllTransactions,
    getAllFraudAlerts,
    getAllComplaints,
    updateFraudAlertStatus,
    updateComplaintStatus
};
