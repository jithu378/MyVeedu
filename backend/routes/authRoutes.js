const express = require("express");
const { customerRegister, customerLogin, refreshAccessToken, logout } = require("../controllers/authController.js");

const router = express.Router();

// Customer Registration
router.post("/register/customer", customerRegister);
router.post("/login", customerLogin);
router.post("/refresh", refreshAccessToken)
router.post("/logout", logout)

// Professional Registration

module.exports = router;