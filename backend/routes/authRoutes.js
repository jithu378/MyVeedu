const express = require("express");
const { customerRegister, customerLogin, refreshAccessToken, logout, verifyAuth } = require("../controllers/authController.js");
const authMiddleware = require("../middleware/authMiddleware.js");
const router = express.Router();

// Customer Registration
router.post("/register/customer", customerRegister);
router.post("/login", customerLogin);
router.post("/refresh", refreshAccessToken)
router.post("/logout", logout)
router.get("/verify", authMiddleware, verifyAuth)

// Professional Registration

module.exports = router;