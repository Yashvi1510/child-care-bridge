import express from "express";
import {
    getApprovedDoctors,
    getDoctorById,
    getDoctorDashboardStats,
    getDoctorProfile,
    updateDoctorProfile,
    uploadProofDocument,
    submitDoctorVerificationProof,
    getDoctorVerificationStatus,
    getDoctorAppointments,
    updateDoctorAppointmentStatus,
    getDoctorAvailability,
    updateDoctorAvailability,
    getDoctorPatients,
    getDoctorPatientDetails,
} from "../controllers/doctorController.js";
import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// ======================================================
// DOCTOR DASHBOARD & METRICS
// ======================================================

router.get(
    "/dashboard/stats",
    protect,
    authorize("doctor"),
    getDoctorDashboardStats
);

// ======================================================
// DOCTOR PROFILE MANAGEMENT
// ======================================================

router.get(
    "/me",
    protect,
    authorize("doctor"),
    getDoctorProfile
);

router.put(
    "/me",
    protect,
    authorize("doctor"),
    updateDoctorProfile
);

// ======================================================
// MANDATORY PROFESSIONAL PROOF SUBMISSION & VERIFICATION
// ======================================================

router.post(
    "/upload-proof",
    protect,
    authorize("doctor"),
    upload.single("document"),
    uploadProofDocument
);

router.post(
    "/verification/submit",
    protect,
    authorize("doctor"),
    upload.single("document"),
    submitDoctorVerificationProof
);

router.get(
    "/verification/status",
    protect,
    authorize("doctor"),
    getDoctorVerificationStatus
);

// ======================================================
// APPOINTMENTS MANAGEMENT
// ======================================================

router.get(
    "/appointments",
    protect,
    authorize("doctor"),
    getDoctorAppointments
);

router.put(
    "/appointments/:id/status",
    protect,
    authorize("doctor"),
    updateDoctorAppointmentStatus
);

// ======================================================
// SCHEDULE & AVAILABILITY
// ======================================================

router.get(
    "/availability",
    protect,
    authorize("doctor"),
    getDoctorAvailability
);

router.put(
    "/availability",
    protect,
    authorize("doctor"),
    updateDoctorAvailability
);

// ======================================================
// AUTHORIZED PATIENT RECORDS
// ======================================================

router.get(
    "/patients",
    protect,
    authorize("doctor"),
    getDoctorPatients
);

router.get(
    "/patients/:childId",
    protect,
    authorize("doctor"),
    getDoctorPatientDetails
);

// ======================================================
// PUBLIC DIRECTORY (Preserved - Keep at bottom)
// ======================================================

router.get(
    "/",
    getApprovedDoctors
);

router.get(
    "/:id",
    getDoctorById
);

export default router;