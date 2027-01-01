const bcrypt = require("bcryptjs");
const Customer = require("../models/Customer.js");
const { sendSuccess } = require("../utils/response.js");
const jwt = require("jsonwebtoken");

const customerRegister = async (req, res) => {

    const { fullName, phone, email, password, confirmPassword } = req.body;

    if (!fullName || !phone || !email || !password || !confirmPassword) {
        const error = new Error("All fields are required");
        error.statusCode = 400;
        throw error;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim().replace(/\s/g, ""); //removes spaces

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
            email: customerData.email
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

const customerLogin = async (req, res) => {

    const { loginId, password, rememberMe } = req.body;

    // Validate login inputs
    if (typeof loginId !== "string" || !loginId.trim() || !password) {
        let error = new Error("Email/Phone and password are required");
        error.statusCode = 400;
        throw error;
    }

    // Normalize login ID
    let normalizedLoginId = loginId.trim();

    let customer;

    if (normalizedLoginId.includes("@")) {
        normalizedLoginId = normalizedLoginId.toLowerCase();

        customer = await Customer.findOne({
            email: normalizedLoginId
        });
    } else {
        normalizedLoginId = normalizedLoginId.replace(/\s/g, "");

        customer = await Customer.findOne({
            phone: normalizedLoginId
        });
    }

    if (!customer) {
        let error = new Error("Invalid email/phone or password");
        error.statusCode = 401;
        throw error;
    }

    let isPasswordMatch = await bcrypt.compare(password, customer.password);

    if (!isPasswordMatch) {
        let error = new Error("Invalid email/phone or password");
        error.statusCode = 401;
        throw error;
    }

    if (!customer.isActive) {
        let error = new Error("Your account is currently inactive. Please contact support.");
        error.statusCode = 403;
        throw error;
    }

    let accessToken = jwt.sign(
        {
            userId: customer._id,
            role: "customer",
            tokenType: "access"
        },
        process.env.ACCESS_TOKEN,
        {
            expiresIn: "15m"
        }
    );

    // Generate Refresh Token
    let refreshToken = jwt.sign(
        {
            userId: customer._id,
            role: "customer",
            tokenType: "refresh"
        },
        process.env.REFRESH_TOKEN,
        {
            expiresIn: rememberMe ? "30d" : "7d"
        }
    );

    // Store Refresh Token in HTTP-only Cookie
    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: rememberMe
            ? 30 * 24 * 60 * 60 * 1000
            : 7 * 24 * 60 * 60 * 1000
    });

    // Send successful login response
    return sendSuccess(res, 200, "Login successful", {
        customerId: customer._id,
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        accessToken
    });

};

const refreshAccessToken = (req, res) => {

    // Retrieve refresh token from browser cookie
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        let error = new Error("Refresh token is missing");
        error.statusCode = 401;
        throw error;
    }

    let decoded;

    try {
        decoded = jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN
        );
    } catch (error) {
        let tokenError = new Error("Refresh token is invalid or expired");
        tokenError.statusCode = 401;
        throw tokenError;
    }

    if (decoded.tokenType !== "refresh") {
        let error = new Error("Invalid refresh token");
        error.statusCode = 401;
        throw error;
    }

    const newAccessToken = jwt.sign(
        {
            userId: decoded.userId,
            role: decoded.role,
            tokenType: "access"
        },
        process.env.ACCESS_TOKEN,
        {
            expiresIn: "15m"
        }
    );

    return sendSuccess(res, 200, "Token refreshed successfully", {
        accessToken: newAccessToken
    });

};

const logout = (req,res) => {
    res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax"
});

return sendSuccess(res, 200, "Logout successful");
}

const verifyAuth = (req, res) => {
    return sendSuccess(res, 200, "Authentication successful", {
        userId : req.user.userId,
        role : req.user.role
    });
};

module.exports = {
    customerRegister,
    customerLogin,
    refreshAccessToken,
    logout,
    verifyAuth
};