import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

import {
    searchAIProducts,
    getAISuggestions,
    getAISuggestionById,
    updateAISuggestion,
    approveAIProduct,
    rejectAIProduct,
    deleteAISuggestion,
    triggerAIAutoUpdate,
} from "../controllers/aiProductController.js";

const router = express.Router();

/*
=========================================================
ALL ROUTES ARE ADMIN ONLY
=========================================================
*/

router.use(protect);
router.use(adminMiddleware);

/*
=========================================================
AI AUTO UPDATE / AUDIT
=========================================================
*/

router.post(
    "/auto-update",
    triggerAIAutoUpdate
);

/*
=========================================================
AI PRODUCT FINDER
=========================================================
*/

router.post(
    "/search",
    searchAIProducts
);


/*
=========================================================
GET SUGGESTIONS
=========================================================
*/

router.get(
    "/",
    getAISuggestions
);

/*
=========================================================
GET SINGLE SUGGESTION
=========================================================
*/

router.get(
    "/:id",
    getAISuggestionById
);

/*
=========================================================
UPDATE SUGGESTION
=========================================================
*/

router.put(
    "/:id",
    updateAISuggestion
);

/*
=========================================================
APPROVE
=========================================================
*/

router.put(
    "/:id/approve",
    approveAIProduct
);

/*
=========================================================
REJECT
=========================================================
*/

router.put(
    "/:id/reject",
    rejectAIProduct
);

/*
=========================================================
DELETE
=========================================================
*/

router.delete(
    "/:id",
    deleteAISuggestion
);

export default router;