import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
    getParentProgress,
    getChildProgress,
    createProgress,
    updateProgress,
    deleteProgress,
    getAIProgressSummary,
} from "../controllers/progressController.js";

const router = express.Router();

// ======================================================
// AUTHENTICATION
// ======================================================

router.use(protect);

// ======================================================
// GET ALL PROGRESS FOR LOGGED-IN PARENT
// GET /api/progress
// ======================================================

router.get(
    "/",
    getParentProgress
);

// ======================================================
// GET PROGRESS FOR ONE CHILD
// GET /api/progress/child/:childId
// ======================================================

router.get(
    "/child/:childId",
    getChildProgress
);

// ======================================================
// CREATE PROGRESS
// POST /api/progress
// ======================================================

router.post(
    "/",
    createProgress
);

// ======================================================
// AI PROGRESS SUMMARY
// POST /api/progress/ai-summary/:childId
// ======================================================

router.post(
    "/ai-summary/:childId",
    getAIProgressSummary
);

// ======================================================
// UPDATE PROGRESS
// PUT /api/progress/:id
// ======================================================

router.put(
    "/:id",
    updateProgress
);

// ======================================================
// DELETE PROGRESS
// DELETE /api/progress/:id
// ======================================================

router.delete(
    "/:id",
    deleteProgress
);

export default router;