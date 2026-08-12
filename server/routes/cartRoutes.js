import express from "express";

import {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
} from "../controllers/cartController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

/*
=====================================================
GET CART
GET /api/cart
=====================================================
*/
router.get(
    "/",
    protect,
    getCart
);

/*
=====================================================
ADD TO CART
POST /api/cart
=====================================================
*/
router.post(
    "/",
    protect,
    addToCart
);

/*
=====================================================
UPDATE CART ITEM
PUT /api/cart/:productId
=====================================================
*/
router.put(
    "/:productId",
    protect,
    updateCartItem
);

/*
=====================================================
REMOVE CART ITEM
DELETE /api/cart/:productId
=====================================================
*/
router.delete(
    "/:productId",
    protect,
    removeFromCart
);

/*
=====================================================
CLEAR CART
DELETE /api/cart
=====================================================
*/
router.delete(
    "/",
    protect,
    clearCart
);

export default router;