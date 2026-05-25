const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Developer = require("../models/Developer");
const protect = require("../middleware/auth");

const router = express.Router();

function getCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction,
  };
}

router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const exists = await Developer.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const developer = await Developer.create({
      username,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Registered successfully",
      apiKey: developer.apiKey,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const developer = await Developer.findOne({ email });
    if (!developer) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, developer.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: developer._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, getCookieOptions());

    res.json({
      message: "Logged in successfully",
      developer: {
        username: developer.username,
        email: developer.email,
        apiKey: developer.apiKey,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", getCookieOptions());
  res.json({ message: "Logged out successfully" });
});

router.get("/me", protect, async (req, res) => {
  try {
    const developer = await Developer.findById(req.developer.id).select(
      "-password",
    );

    if (!developer) {
      return res.status(404).json({ message: "Developer not found" });
    }

    res.json(developer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
