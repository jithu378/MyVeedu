const express = require("express");
const { registerCustomer } = require("../controllers/authController.js");

const router = express.Router();

// Customer Registration
router.post("/register/customer", registerCustomer);

// Professional Registration
router.post("/register/professional", (req, res) => {

});

module.exports = router;