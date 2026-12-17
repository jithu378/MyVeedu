const bcrypt = require("bcryptjs");
const Customer = require("../models/Customer.js");
const { sendSuccess, sendError } = require("../utils/response.js");

const registerCustomer = async (req, res, next) => {

    const { fullName, phone, email, password, confirmPassword } = req.body;

    if (!fullName || !phone || !email || !password || !confirmPassword) {
        const error = new Error("All fields are required");
        error.statusCode = 400;
        throw error;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    if (password !== confirmPassword) {
        const error = new Error("Passwords do not match");
        error.statusCode = 400;
        throw error;
    }

    const phonePattern = /^[6-9]\d{9}$/;

    if (!phonePattern.test(normalizedPhone)) {
        let error = new Error("Please enter a valid Indian mobile number");
        error.statusCode = 400;
        throw error;
    }

    // Check whether the phone number already exists
    let existPhone = await Customer.findOne({ phone: normalizedPhone });

    if (existPhone) {
        let error = new Error("Enter another phone number");
        error.statusCode = 409;
        throw error;
    }

    // Check whether the email already exists
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
        let error = new Error("Please enter a valid email address");
        error.statusCode = 400;
        throw error;
    }

    let existEmail = await Customer.findOne({ email: normalizedEmail });

    if (existEmail) {
        let error = new Error("Enter another email address");
        error.statusCode = 409;
        throw error;
    }

    // Hash the customer's password using bcryptjs
    let hashpass = await bcrypt.hash(password, 10);

    // Create a new customer document in MongoDB
    try {
        let customerData = await Customer.create({
            fullName,
            phone: normalizedPhone,
            email: normalizedEmail,
            password: hashpass
        });

        return sendSuccess(res, 201, "Customer registered successfully", {
            customerId: customerData._id,
            fullName: customerData.fullName,
            phone: customerData.phone,
            email: customerData.email,
            isPhoneVerified: customerData.isPhoneVerified
        });

    } catch (error) {

        if (error.code === 11000) {
            let duplicateField = Object.keys(error.keyValue)[0];

            let message = duplicateField === "phone"
                ? "Phone number already registered"
                : "Email address already registered";

            let duplicateError = new Error(message);
            duplicateError.statusCode = 409;
            throw duplicateError;
        }

        throw error;
    }
};

module.exports = {
    registerCustomer
};
