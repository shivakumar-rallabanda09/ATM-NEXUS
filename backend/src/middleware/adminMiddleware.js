const jwt = require("jsonwebtoken");

const requireAdmin = (req, res, next) => {
    try {
        // Check whether authentication middleware attached the user
        if (!req.user) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        // Check admin role
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required"
            });
        }

        next();

    } catch (error) {
        console.error("Admin middleware error:", error);

        return res.status(500).json({
            message: "Admin authorization failed"
        });
    }
};

module.exports = requireAdmin;
