const express = require("express");

const {
    createComplaint,
    getMyComplaints
} = require("../controllers/complaintController");

const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

// Submit a complaint
router.post("/", authenticateToken, createComplaint);

// Get logged-in user's complaints
router.get("/my", authenticateToken, getMyComplaints);

module.exports = router;
