import express from "express";
import { handleParentChat } from "../controllers/chatController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// POST /api/chat - Protected endpoint for parent AI chatbot
router.post("/", protect, handleParentChat);

export default router;
