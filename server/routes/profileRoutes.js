import express from "express";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import {
    getMyProfile,
    updateMyProfile,
    uploadProfilePhoto,
} from "../controllers/profileController.js";

const router = express.Router();

// GET /api/profile
router.get("/", protect, getMyProfile);

// PUT /api/profile
router.put("/", protect, updateMyProfile);

// POST /api/profile/photo
router.post("/photo", protect, upload.single("photo"), uploadProfilePhoto);

export default router;