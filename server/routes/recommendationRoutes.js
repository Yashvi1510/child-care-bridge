import express from "express";

import {
    getChildRecommendations,
} from "../controllers/recommendationController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Supported routes for AI Professional recommendations
router.post(
    "/professionals",
    protect,
    getChildRecommendations
);

router.get(
    "/professionals/:childId",
    protect,
    getChildRecommendations
);

router.get(
    "/child/:childId",
    protect,
    getChildRecommendations
);

router.post(
    "/",
    protect,
    getChildRecommendations
);

router.get(
    "/:childId",
    protect,
    getChildRecommendations
);

export default router;