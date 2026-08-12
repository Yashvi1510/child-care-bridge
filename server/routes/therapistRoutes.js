import express from "express";
import {
    getApprovedTherapists,
    getTherapistById,
    getTherapistDashboardStats,
    getTherapistProfile,
    updateTherapistProfile,
    uploadProofDocument,
    submitTherapistVerificationProof,
    getTherapistVerificationStatus,
    getTherapistAppointments,
    updateTherapistAppointmentStatus,
    getTherapistAvailability,
    updateTherapistAvailability,
    getTherapistChildren,
    getTherapistChildDetails,
    getTherapistTherapyPlans,
    createTherapyPlan,
    updateTherapyPlan,
    getTherapistSessionRecords,
    createSessionRecord,
    getTherapistChildProgress,
    recordChildProgress,
    getTherapistProducts,
    recommendProductToChild,
    getTherapistProductRecommendations,
    getTherapistNotifications,
    markTherapistNotificationRead,
} from "../controllers/therapistController.js";
import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// ======================================================
// THERAPIST DASHBOARD & METRICS
// ======================================================

router.get(
    "/dashboard/stats",
    protect,
    authorize("therapist"),
    getTherapistDashboardStats
);

// ======================================================
// THERAPIST PROFILE MANAGEMENT
// ======================================================

router.get(
    "/me",
    protect,
    authorize("therapist"),
    getTherapistProfile
);

router.put(
    "/me",
    protect,
    authorize("therapist"),
    updateTherapistProfile
);

// ======================================================
// MANDATORY PROFESSIONAL PROOF SUBMISSION & VERIFICATION
// ======================================================

router.post(
    "/upload-proof",
    protect,
    authorize("therapist"),
    upload.single("document"),
    uploadProofDocument
);

router.post(
    "/verification/submit",
    protect,
    authorize("therapist"),
    upload.single("document"),
    submitTherapistVerificationProof
);

router.get(
    "/verification/status",
    protect,
    authorize("therapist"),
    getTherapistVerificationStatus
);

// ======================================================
// APPOINTMENTS & THERAPY SESSIONS MANAGEMENT
// ======================================================

router.get(
    "/appointments",
    protect,
    authorize("therapist"),
    getTherapistAppointments
);

router.put(
    "/appointments/:id/status",
    protect,
    authorize("therapist"),
    updateTherapistAppointmentStatus
);

// ======================================================
// SCHEDULE & AVAILABILITY
// ======================================================

router.get(
    "/availability",
    protect,
    authorize("therapist"),
    getTherapistAvailability
);

router.put(
    "/availability",
    protect,
    authorize("therapist"),
    updateTherapistAvailability
);

// ======================================================
// AUTHORIZED CLIENT / CHILD RECORDS
// ======================================================

router.get(
    "/children",
    protect,
    authorize("therapist"),
    getTherapistChildren
);

router.get(
    "/children/:childId",
    protect,
    authorize("therapist"),
    getTherapistChildDetails
);

// ======================================================
// THERAPY PLANS MANAGEMENT
// ======================================================

router.get(
    "/therapy-plans",
    protect,
    authorize("therapist"),
    getTherapistTherapyPlans
);

router.post(
    "/therapy-plans",
    protect,
    authorize("therapist"),
    createTherapyPlan
);

router.put(
    "/therapy-plans/:planId",
    protect,
    authorize("therapist"),
    updateTherapyPlan
);

// ======================================================
// CLINICAL SESSION RECORDS
// ======================================================

router.get(
    "/sessions",
    protect,
    authorize("therapist"),
    getTherapistSessionRecords
);

router.post(
    "/sessions",
    protect,
    authorize("therapist"),
    createSessionRecord
);

// ======================================================
// CHILD PROGRESS TRACKING
// ======================================================

router.get(
    "/progress/:childId",
    protect,
    authorize("therapist"),
    getTherapistChildProgress
);

router.post(
    "/progress/:childId",
    protect,
    authorize("therapist"),
    recordChildProgress
);

// ======================================================
// THERAPY PRODUCTS & RECOMMENDATIONS
// ======================================================

router.get(
    "/products",
    protect,
    authorize("therapist"),
    getTherapistProducts
);

router.post(
    "/products/recommend",
    protect,
    authorize("therapist"),
    recommendProductToChild
);

router.get(
    "/products/recommendations",
    protect,
    authorize("therapist"),
    getTherapistProductRecommendations
);

// ======================================================
// NOTIFICATIONS
// ======================================================

router.get(
    "/notifications",
    protect,
    authorize("therapist"),
    getTherapistNotifications
);

router.put(
    "/notifications/:id/read",
    protect,
    authorize("therapist"),
    markTherapistNotificationRead
);

// ======================================================
// PUBLIC DIRECTORY (Preserved - Keep at bottom)
// ======================================================

router.get(
    "/",
    getApprovedTherapists
);

router.get(
    "/:id",
    getTherapistById
);

export default router;