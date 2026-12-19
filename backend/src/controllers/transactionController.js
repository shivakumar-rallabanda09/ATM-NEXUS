const db = require("../config/db");
const { calculateFraudScore } = require("../services/fraudDetectionService");

const createTransaction = async (req, res) => {
    try {
        const userId = req.user.id;

        const {
            amount,
            atm_location,
            transaction_type
        } = req.body;

        if (!amount || !atm_location) {
            return res.status(400).json({
                message: "Amount and ATM location are required"
            });
        }

        // Get user's previous transaction count
        const [countResult] = await db.query(
            `SELECT COUNT(*) AS transactionCount
             FROM transactions
             WHERE user_id = ?`,
            [userId]
        );

        const transactionCount = countResult[0].transactionCount;

        // Check whether the user has previously used this ATM location
        const [locationResult] = await db.query(
            `SELECT COUNT(*) AS locationCount
             FROM transactions
             WHERE user_id = ?
             AND atm_location = ?`,
            [userId, atm_location]
        );

        const differentLocation = locationResult[0].locationCount === 0;

        // Calculate fraud score
        const fraudResult = calculateFraudScore({
            amount: Number(amount),
            transactionCount,
            differentLocation
        });

        const fraudScore = fraudResult.fraudScore;
        const status = fraudResult.decision;

        // Determine risk level
        let riskLevel = "LOW";

        if (fraudScore >= 70) {
            riskLevel = "HIGH";
        } else if (fraudScore >= 40) {
            riskLevel = "MEDIUM";
        }

        // Insert transaction
        const [result] = await db.query(
            `INSERT INTO transactions
            (user_id, amount, atm_location, transaction_type, status, fraud_score)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                userId,
                amount,
                atm_location,
                transaction_type || "WITHDRAWAL",
                status,
                fraudScore
            ]
        );

        const transactionId = result.insertId;

        // Create fraud alert for medium/high risk
        if (fraudScore >= 40) {

            const alertMessage =
                status === "BLOCKED"
                    ? "High-risk transaction blocked automatically"
                    : "Suspicious transaction detected and requires attention";

            await db.query(
                `INSERT INTO fraud_alerts
                (transaction_id, user_id, fraud_score, risk_level, alert_message, status)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    transactionId,
                    userId,
                    fraudScore,
                    riskLevel,
                    alertMessage,
                    "OPEN"
                ]
            );
        }

        res.status(201).json({
            message: "Transaction analyzed successfully",
            transaction: {
                id: transactionId,
                user_id: userId,
                amount: Number(amount),
                atm_location,
                transaction_type: transaction_type || "WITHDRAWAL",
                status,
                fraud_score: fraudScore,
                risk_level: riskLevel
            }
        });

    } catch (error) {
        console.error("Transaction error:", error);

        res.status(500).json({
            message: "Transaction processing failed",
            error: error.message
        });
    }
};


const getMyTransactions = async (req, res) => {
    try {
        const userId = req.user.id;

        const [transactions] = await db.query(
            `SELECT *
             FROM transactions
             WHERE user_id = ?
             ORDER BY transaction_time DESC`,
            [userId]
        );

        res.json({
            message: "Transactions retrieved successfully",
            transactions
        });

    } catch (error) {
        console.error("Transaction retrieval error:", error);

        res.status(500).json({
            message: "Failed to retrieve transactions",
            error: error.message
        });
    }
};


module.exports = {
    createTransaction,
    getMyTransactions
};
