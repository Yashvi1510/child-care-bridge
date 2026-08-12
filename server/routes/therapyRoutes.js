import express from "express";

import {
    createTherapy,
    getMyTherapies,
    getApprovedTherapies,
    getTherapyById,
    updateTherapy,
    deleteTherapy,
} from "../controllers/therapyController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Therapist
router.post("/", authMiddleware, createTherapy);

router.get(
    "/my",
    authMiddleware,
    getMyTherapies
);

// Public / Parent
router.get(
    "/approved",
    getApprovedTherapies
);

router.get(
    "/:id",
    getTherapyById
);

// Therapist CRUD
router.put(
    "/:id",
    authMiddleware,
    updateTherapy
);

router.delete(
    "/:id",
    authMiddleware,
    deleteTherapy
);

export default router;