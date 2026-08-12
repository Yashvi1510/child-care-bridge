import express from 'express';
import { runScreening } from '../controllers/aiController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/screening', protect, runScreening);

export default router;
