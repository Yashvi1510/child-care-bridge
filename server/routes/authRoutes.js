import express from "express";

import {
    registerUser,
    loginUser,
    checkEmail,
} from "../controllers/authController.js";

const router = express.Router();

// ======================================================
// REGISTER
// POST /api/auth/register
// ======================================================

router.post(
    "/register",
    registerUser
);

// ======================================================
// LOGIN
// POST /api/auth/login
// ======================================================

router.post(
    "/login",
    loginUser
);

// ======================================================
// CHECK EMAIL AVAILABILITY
// GET /api/auth/check-email?email=...
// ======================================================

router.get(
    "/check-email",
    checkEmail
);

export default router;