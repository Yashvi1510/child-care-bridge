
import express from "express";

import {
    getAllProfessionals,
    updateVerificationStatus,
} from "../controllers/adminController.js";

import protect from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(adminMiddleware);

// ======================================================
// GET PROFESSIONALS / VERIFICATION REQUESTS
// GET /api/admin/verification
// GET /api/admin/professionals
// ======================================================

router.get("/", getAllProfessionals);
router.get("/verification", getAllProfessionals);
router.get("/professionals", getAllProfessionals);

// ======================================================
// UPDATE VERIFICATION STATUS (PATCH / PUT ALIASES)
// PATCH /api/admin/users/:id/verification
// PUT /api/admin/users/:id/verification
// PATCH /api/admin/verification/:id
// PUT /api/admin/verification/:id
// ======================================================

router.patch("/users/:id/verification", updateVerificationStatus);
router.put("/users/:id/verification", updateVerificationStatus);
router.patch("/verification/:id", updateVerificationStatus);
router.put("/verification/:id", updateVerificationStatus);

// ======================================================
// LEGACY STATUS ACTION ROUTES
// ======================================================

const changeVerificationStatus = (verificationStatus) => {
    return (req, res, next) => {
        req.body = {
            ...(req.body || {}),
            verificationStatus,
        };

        return updateVerificationStatus(req, res, next);
    };
};

router.put("/:id/approve", changeVerificationStatus("verified"));
router.put("/:id/reject", changeVerificationStatus("rejected"));
router.put("/:id/pending", changeVerificationStatus("pending"));

router.put("/verification/:id/approve", changeVerificationStatus("verified"));
router.put("/verification/:id/reject", changeVerificationStatus("rejected"));
router.put("/verification/:id/pending", changeVerificationStatus("pending"));

export default router;
