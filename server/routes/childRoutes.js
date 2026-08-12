import express from "express";

import {
    createChild,
    getMyChildren,
    getChildById,
    updateChild,
    deleteChild,
    uploadChildPhoto,
} from "../controllers/childController.js";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// CREATE CHILD
router.post("/", protect, createChild);

// GET ALL MY CHILDREN
router.get("/", protect, getMyChildren);

// GET CHILD BY ID
router.get("/:id", protect, getChildById);

// UPDATE CHILD
router.put("/:id", protect, updateChild);

// UPLOAD CHILD PHOTO
router.post("/:id/photo", protect, upload.single("photo"), uploadChildPhoto);

// DELETE CHILD
router.delete("/:id", protect, deleteChild);

export default router;