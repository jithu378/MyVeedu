const express = require("express");
const { registerCustomer, loginCustomer, refreshAccessToken } = require("../controllers/authController.js");

const router = express.Router();

// Customer Registration
router.post("/register/customer", registerCustomer);
router.post("/login", loginCustomer);
router.post("/refresh", refreshAccessToken)

// Professional Registration
router.post("/register/professional", (req, res) => {

});

module.exports = router;