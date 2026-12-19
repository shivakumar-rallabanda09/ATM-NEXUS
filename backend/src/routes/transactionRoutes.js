const express = require("express");

const {
    createTransaction,
    getMyTransactions
} = require("../controllers/transactionController");

const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authenticateToken, createTransaction);

router.get("/my", authenticateToken, getMyTransactions);

module.exports = router;
