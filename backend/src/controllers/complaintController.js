const db = require("../config/db");

const createComplaint = async (req, res) => {
    try {
        const userId = req.user.id;

        const {
            transaction_id,
            complaint_type,
            description,
            evidence
        } = req.body;

        if (!description) {
            return res.status(400).json({
                message: "Complaint description is required"
            });
        }

        // If transaction ID is provided, verify that it belongs to the logged-in user
        if (transaction_id) {
            const [transaction] = await db.query(
                `SELECT id
                 FROM transactions
                 WHERE id = ? AND user_id = ?`,
                [transaction_id, userId]
            );

            if (transaction.length === 0) {
                return res.status(404).json({
                    message: "Transaction not found for this user"
                });
            }
        }

        const [result] = await db.query(
            `INSERT INTO complaints
            (user_id, transaction_id, complaint_type, description, evidence, status)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                userId,
                transaction_id || null,
                complaint_type || "FRAUD",
                description,
                evidence || null,
                "PENDING"
            ]
        );

        res.status(201).json({
            message: "Complaint submitted successfully",
            complaint: {
                id: result.insertId,
                user_id: userId,
                transaction_id: transaction_id || null,
                complaint_type: complaint_type || "FRAUD",
                description,
                evidence: evidence || null,
                status: "PENDING"
            }
        });

    } catch (error) {
        console.error("Complaint creation error:", error);

        res.status(500).json({
            message: "Complaint submission failed",
            error: error.message
        });
    }
};


const getMyComplaints = async (req, res) => {
    try {
        const userId = req.user.id;

        const [complaints] = await db.query(
            `SELECT *
             FROM complaints
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [userId]
        );

        res.json({
            message: "Complaints retrieved successfully",
            complaints
        });

    } catch (error) {
        console.error("Complaint retrieval error:", error);

        res.status(500).json({
            message: "Failed to retrieve complaints",
            error: error.message
        });
    }
};


module.exports = {
    createComplaint,
    getMyComplaints
};
