import express from "express";

import {
    createScreening,
    getMyScreenings,
    getScreeningById,
} from "../controllers/screeningController.js";

import protect from "../middleware/authMiddleware.js";

import {
    getScreeningRecommendations,
} from "../controllers/screeningRecommendationController.js";

const router = express.Router();

// ======================================================
// CREATE AI SCREENING
// POST /api/screenings
// ======================================================

router.post(
    "/",
    protect,
    createScreening
);

// ======================================================
// SCREENING HISTORY
// GET /api/screenings
// ======================================================

router.get(
    "/",
    protect,
    getMyScreenings
);

// ======================================================
// SCREENING RECOMMENDATIONS
// GET /api/screenings/:id/recommendations
// ======================================================

router.get(
    "/:id/recommendations",
    protect,
    getScreeningRecommendations
);

// ======================================================
// SCREENING DETAIL
// GET /api/screenings/:id
// ======================================================

router.get(
    "/:id",
    protect,
    getScreeningById
);

export default router;