import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

import {
    getMyOrders,
    getOrderById,
    checkout,
    updateOrderStatus,
} from "../controllers/orderController.js";

const router = express.Router();

/*
=========================================================
PARENT
=========================================================
*/

router.get(
    "/my",
    protect,
    getMyOrders
);

router.post(
    "/checkout",
    protect,
    checkout
);

router.get(
    "/:id",
    protect,
    getOrderById
);

/*
=========================================================
ADMIN
=========================================================
*/

router.put(
    "/:id/status",
    protect,
    adminMiddleware,
    updateOrderStatus
);

export default router;