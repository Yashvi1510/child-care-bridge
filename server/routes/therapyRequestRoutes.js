import express from "express";

import {
    getTherapistRequests,
    getTherapyRequestById,
    createTherapyRequest,
    acceptTherapyRequest,
    rejectTherapyRequest,
} from "../controllers/therapyRequestController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// ======================================================
// CREATE THERAPY REQUEST
// POST /api/therapy-requests
// ======================================================

router.post("/", protect, createTherapyRequest);

// ======================================================
// GET THERAPIST REQUESTS
// GET /api/therapy-requests/therapist
// ======================================================

router.get("/therapist", protect, getTherapistRequests);

// ======================================================
// GET SINGLE REQUEST
// GET /api/therapy-requests/:id
// ======================================================

router.get("/:id", protect, getTherapyRequestById);

// ======================================================
// ACCEPT REQUEST
// PUT /api/therapy-requests/:id/accept
// ======================================================

router.put("/:id/accept", protect, acceptTherapyRequest);

// ======================================================
// REJECT REQUEST
// PUT /api/therapy-requests/:id/reject
// ======================================================

router.put("/:id/reject", protect, rejectTherapyRequest);

export default router;