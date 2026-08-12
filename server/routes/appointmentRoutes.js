import express from "express";

import {
    createAppointment,
    getParentAppointments,
    cancelAppointment,
} from "../controllers/appointmentController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
    "/",
    protect,
    createAppointment
);

router.get(
    "/my",
    protect,
    getParentAppointments
);

router.put(
    "/:id/cancel",
    protect,
    cancelAppointment
);

export default router;