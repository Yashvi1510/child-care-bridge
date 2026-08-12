import express from "express";

import {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
} from "../controllers/categoryController.js";

import protect from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

/*
=========================================================
PUBLIC
=========================================================
*/

router.get("/", getCategories);

router.get("/:id", getCategoryById);

/*
=========================================================
ADMIN
=========================================================
*/

router.post(
    "/",
    protect,
    adminMiddleware,
    createCategory
);

router.put(
    "/:id",
    protect,
    adminMiddleware,
    updateCategory
);

export default router;