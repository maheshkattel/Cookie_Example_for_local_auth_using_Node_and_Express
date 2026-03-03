const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

const router = express.Router();


// REGISTER
router.post("/register", async (req, res) =>
{
    try {
        const { name, email, password } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        res.json({ message: "User registered successfully" });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// LOGIN
router.post("/login", async (req, res) =>
{
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.json({ message: "Invalid credentials" });
        }

        // 🔥 STORE USER IN SESSION
        req.session.userId = user._id;

        res.json({ message: "Login successful" });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// LOGOUT
router.get("/logout", (req, res) =>
{
    req.session.destroy(() =>
    {
        res.clearCookie("connect.sid");
        res.json({ message: "Logged out successfully" });
    });
});


// PROTECTED ROUTE
router.get("/profile", async (req, res) =>
{
    if (!req.session.userId) {
        return res.status(401).json({ message: "Not logged in" });
    }

    const user = await User.findById(req.session.userId).select("-password");
    res.json(user);
});

module.exports = router;