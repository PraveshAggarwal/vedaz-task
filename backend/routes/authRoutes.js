const express = require("express");
const { register, login, logout, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// POST /api/auth/register  — create account
router.post("/register", register);

// POST /api/auth/login     — get JWT
router.post("/login", login);

// POST /api/auth/logout    — mark user offline (protected)
router.post("/logout", protect, logout);

// GET  /api/auth/me        — verify token + return user (protected)
router.get("/me", protect, getMe);

module.exports = router;
