import express from "express";

import {
    getProducts,
    getPublishedProducts,
    getProductById,
    createProduct,
    approveProduct,
    unpublishProduct,
    deleteProduct,
    getAIProductRecommendations,
} from "../controllers/productController.js";

import protect from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

/*
=========================================================
PUBLIC / PARENT
=========================================================
*/

router.get(
    "/published",
    getPublishedProducts
);

router.get(
    "/:id",
    getProductById
);

/*
=========================================================
AI PRODUCT RECOMMENDATION
=========================================================
*/

router.post(
    "/ai-recommend",
    protect,
    getAIProductRecommendations
);

/*
=========================================================
ADMIN
=========================================================
*/

router.get(
    "/",
    protect,
    adminMiddleware,
    getProducts
);

router.post(
    "/",
    protect,
    adminMiddleware,
    createProduct
);

router.put(
    "/:id/approve",
    protect,
    adminMiddleware,
    approveProduct
);

router.put(
    "/:id/unpublish",
    protect,
    adminMiddleware,
    unpublishProduct
);

router.delete(
    "/:id",
    protect,
    adminMiddleware,
    deleteProduct
);

export default router;