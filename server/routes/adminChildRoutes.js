import express from "express";

import {
    getAdminChildren,
    getAdminChildProfile,
    viewAdminChildReport,
    getChildAuditLogs,
} from "../controllers/adminChildController.js";

import protect from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// ======================================================
// ADMIN ACCESS
// ======================================================

router.use(protect);
router.use(adminMiddleware);

// ======================================================
// CHILD MANAGEMENT
// ======================================================

// GET /api/admin/children
router.get(
    "/",
    getAdminChildren
);

// GET /api/admin/children/:id
router.get(
    "/:id",
    getAdminChildProfile
);

// GET /api/admin/children/:id/reports/:reportIndex
router.get(
    "/:id/reports/:reportIndex",
    viewAdminChildReport
);

// GET /api/admin/children/:id/audit-logs
router.get(
    "/:id/audit-logs",
    getChildAuditLogs
);

export default router;