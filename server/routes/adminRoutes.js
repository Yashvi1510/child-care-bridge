import express from "express";

import protect from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

import {
    // ==================================================
    // DASHBOARD
    // ==================================================
    getAdminDashboard,
    getAdminReports,

    // ==================================================
    // USER MANAGEMENT
    // ==================================================
    getAllUsers,
    getUserById,
    updateUser,
    updateUserStatus,
    resetUserPassword,
    deleteUser,
    getUserActivity,
    getUserAppointments,
    getUserOrders,
    getUserChildren,
    getUserReports,
    getUserDonations,

    // ==================================================
    // PARENT MANAGEMENT
    // ==================================================
    getAllParents,
    getParentById,
    updateParent,
    updateParentStatus,
    deleteParent,
    getParentChildren,
    getParentOrders,
    getParentAppointments,
    getParentProgress,
    getParentScreenings,
    getParentCommunity,
    getParentDonations,
    getParentCart,
    getParentActivity,
    contactParent,

    // ==================================================
    // PROFESSIONALS
    // ==================================================
    updateVerificationStatus,
    getAllProfessionals,

    // ==================================================
    // PRODUCTS
    // ==================================================
    getAdminProducts,
    createAdminProduct,
    updateAdminProduct,
    deleteAdminProduct,

    // ==================================================
    // ORDERS
    // ==================================================
    getAdminOrders,
    updateAdminOrderStatus,

    // ==================================================
    // APPOINTMENTS
    // ==================================================
    getAdminAppointments,
    updateAdminAppointmentStatus,

    // ==================================================
    // CHILDREN
    // ==================================================
    getAdminChildren,

    // ==================================================
    // DONATIONS
    // ==================================================
    getAdminDonations,
    createAdminDonation,
    updateAdminDonationStatus,
} from "../controllers/adminController.js";

const router = express.Router();


// ======================================================
// ADMIN SECURITY
// ======================================================
//
// Every route below requires:
//
// 1. Valid JWT
// 2. Admin role
//
// ======================================================

router.use(protect);
router.use(adminMiddleware);


// ======================================================
// ADMIN DASHBOARD
// ======================================================

// GET /api/admin/dashboard
router.get(
    "/dashboard",
    getAdminDashboard
);


// ======================================================
// ADMIN REPORTS
// ======================================================

// GET /api/admin/reports
router.get(
    "/reports",
    getAdminReports
);


// ======================================================
// USER MANAGEMENT
// ======================================================


// ------------------------------------------------------
// Get all users
//
// GET /api/admin/users
// ------------------------------------------------------

router.get(
    "/users",
    getAllUsers
);


// ------------------------------------------------------
// Get single user
//
// GET /api/admin/users/:id
// ------------------------------------------------------

router.get(
    "/users/:id",
    getUserById
);


// ------------------------------------------------------
// Edit user
//
// PUT /api/admin/users/:id
// ------------------------------------------------------

router.put(
    "/users/:id",
    updateUser
);


// ------------------------------------------------------
// Activate / Block user
//
// PATCH /api/admin/users/:id/status
// ------------------------------------------------------

router.patch(
    "/users/:id/status",
    updateUserStatus
);


// ------------------------------------------------------
// Reset user password
//
// PATCH /api/admin/users/:id/reset-password
// ------------------------------------------------------

router.patch(
    "/users/:id/reset-password",
    resetUserPassword
);


// ------------------------------------------------------
// Delete user
//
// DELETE /api/admin/users/:id
// ------------------------------------------------------

router.delete(
    "/users/:id",
    deleteUser
);


// ------------------------------------------------------
// View user activity
//
// GET /api/admin/users/:id/activity
// ------------------------------------------------------

router.get(
    "/users/:id/activity",
    getUserActivity
);


// ------------------------------------------------------
// View user's appointments
//
// GET /api/admin/users/:id/appointments
// ------------------------------------------------------

router.get(
    "/users/:id/appointments",
    getUserAppointments
);


// ------------------------------------------------------
// View user's orders
//
// GET /api/admin/users/:id/orders
// ------------------------------------------------------

router.get(
    "/users/:id/orders",
    getUserOrders
);


// ------------------------------------------------------
// View user's children
//
// GET /api/admin/users/:id/children
// ------------------------------------------------------

router.get(
    "/users/:id/children",
    getUserChildren
);


// ------------------------------------------------------
// View user's reports
//
// GET /api/admin/users/:id/reports
// ------------------------------------------------------

router.get(
    "/users/:id/reports",
    getUserReports
);


// ------------------------------------------------------
// View user's donations
//
// GET /api/admin/users/:id/donations
// ------------------------------------------------------

router.get(
    "/users/:id/donations",
    getUserDonations
);


// ======================================================
// PARENT MANAGEMENT
// ======================================================
//
// Parent-specific management is separated from the
// general User Management section.
//
// Features:
//
// - View all parents
// - Search/filter parents
// - View parent details
// - Edit parent
// - Suspend / activate parent
// - Delete parent
// - View children
// - View orders
// - View appointments
// - View progress
// - View AI screening history
// - View community activity
// - View donations
// - View cart
// - View complete activity
// - Contact parent
//
// ======================================================


// ------------------------------------------------------
// Get all parents
//
// GET /api/admin/parents
//
// Optional query parameters:
//
// ?search=yashvi
// ?status=active
// ?status=suspended
// ?language=en
// ?language=hi
// ?language=gu
//
// ------------------------------------------------------

router.get(
    "/parents",
    getAllParents
);


// ------------------------------------------------------
// Get complete parent details
//
// GET /api/admin/parents/:id
//
// ------------------------------------------------------

router.get(
    "/parents/:id",
    getParentById
);


// ------------------------------------------------------
// Edit parent
//
// PUT /api/admin/parents/:id
//
// ------------------------------------------------------

router.put(
    "/parents/:id",
    updateParent
);


// ------------------------------------------------------
// Activate / Suspend parent
//
// PATCH /api/admin/parents/:id/status
//
// Body:
//
// {
//     "status": "active"
// }
//
// OR
//
// {
//     "status": "suspended"
// }
//
// ------------------------------------------------------

router.patch(
    "/parents/:id/status",
    updateParentStatus
);


// ------------------------------------------------------
// Delete parent
//
// DELETE /api/admin/parents/:id
//
// ------------------------------------------------------

router.delete(
    "/parents/:id",
    deleteParent
);


// ------------------------------------------------------
// Get parent's children
//
// GET /api/admin/parents/:id/children
//
// ------------------------------------------------------

router.get(
    "/parents/:id/children",
    getParentChildren
);


// ------------------------------------------------------
// Get parent's orders
//
// GET /api/admin/parents/:id/orders
//
// ------------------------------------------------------

router.get(
    "/parents/:id/orders",
    getParentOrders
);


// ------------------------------------------------------
// Get parent's appointments
//
// GET /api/admin/parents/:id/appointments
//
// ------------------------------------------------------

router.get(
    "/parents/:id/appointments",
    getParentAppointments
);


// ------------------------------------------------------
// Get parent's progress records
//
// GET /api/admin/parents/:id/progress
//
// ------------------------------------------------------

router.get(
    "/parents/:id/progress",
    getParentProgress
);


// ------------------------------------------------------
// Get parent's AI screening history
//
// GET /api/admin/parents/:id/screenings
//
// ------------------------------------------------------

router.get(
    "/parents/:id/screenings",
    getParentScreenings
);


// ------------------------------------------------------
// Get parent's community activity
//
// GET /api/admin/parents/:id/community
//
// ------------------------------------------------------

router.get(
    "/parents/:id/community",
    getParentCommunity
);


// ------------------------------------------------------
// Get parent's donations
//
// GET /api/admin/parents/:id/donations
//
// ------------------------------------------------------

router.get(
    "/parents/:id/donations",
    getParentDonations
);


// ------------------------------------------------------
// Get parent's cart
//
// GET /api/admin/parents/:id/cart
//
// Note:
// There is currently no Wishlist/Saved Product model.
// Therefore cart products are returned separately.
//
// ------------------------------------------------------

router.get(
    "/parents/:id/cart",
    getParentCart
);


// ------------------------------------------------------
// Get complete parent activity
//
// GET /api/admin/parents/:id/activity
//
// Includes:
//
// - Registration
// - Last login
// - Children
// - Orders
// - Appointments
// - Progress
// - AI screenings
// - Community
// - Donations
//
// ------------------------------------------------------

router.get(
    "/parents/:id/activity",
    getParentActivity
);


// ------------------------------------------------------
// Contact parent
//
// POST /api/admin/parents/:id/contact
//
// ------------------------------------------------------

router.post(
    "/parents/:id/contact",
    contactParent
);


// ======================================================
// PROFESSIONAL MANAGEMENT
// ======================================================


// ------------------------------------------------------
// Get all professionals
//
// GET /api/admin/professionals
// ------------------------------------------------------

router.get(
    "/professionals",
    getAllProfessionals
);


// ------------------------------------------------------
// Update professional verification
//
// PATCH /api/admin/users/:id/verification
// ------------------------------------------------------

router.patch(
    "/users/:id/verification",
    updateVerificationStatus
);


// ======================================================
// PRODUCT MANAGEMENT
// ======================================================


// ------------------------------------------------------
// Get admin products
//
// GET /api/admin/products
// ------------------------------------------------------

router.get(
    "/products",
    getAdminProducts
);


// ------------------------------------------------------
// Create product
//
// POST /api/admin/products
// ------------------------------------------------------

router.post(
    "/products",
    createAdminProduct
);


// ------------------------------------------------------
// Update product
//
// PUT /api/admin/products/:id
// ------------------------------------------------------

router.put(
    "/products/:id",
    updateAdminProduct
);


// ------------------------------------------------------
// Delete product
//
// DELETE /api/admin/products/:id
// ------------------------------------------------------

router.delete(
    "/products/:id",
    deleteAdminProduct
);


// ======================================================
// ORDER MANAGEMENT
// ======================================================


// ------------------------------------------------------
// Get all orders
//
// GET /api/admin/orders
// ------------------------------------------------------

router.get(
    "/orders",
    getAdminOrders
);


// ------------------------------------------------------
// Update order status
//
// PATCH /api/admin/orders/:id/status
// ------------------------------------------------------

router.patch(
    "/orders/:id/status",
    updateAdminOrderStatus
);


// ======================================================
// APPOINTMENT MANAGEMENT
// ======================================================


// ------------------------------------------------------
// Get all appointments
//
// GET /api/admin/appointments
// ------------------------------------------------------

router.get(
    "/appointments",
    getAdminAppointments
);


// ------------------------------------------------------
// Update appointment status
//
// PATCH /api/admin/appointments/:id/status
// ------------------------------------------------------

router.patch(
    "/appointments/:id/status",
    updateAdminAppointmentStatus
);


// ======================================================
// CHILD MANAGEMENT
// ======================================================


// ------------------------------------------------------
// Get all children
//
// GET /api/admin/children
// ------------------------------------------------------

router.get(
    "/children",
    getAdminChildren
);


// ======================================================
// DONATION MANAGEMENT
// ======================================================


// ------------------------------------------------------
// Get all donations
//
// GET /api/admin/donations
// ------------------------------------------------------

router.get(
    "/donations",
    getAdminDonations
);


// ------------------------------------------------------
// Create donation
//
// POST /api/admin/donations
// ------------------------------------------------------

router.post(
    "/donations",
    createAdminDonation
);


// ------------------------------------------------------
// Update donation status
//
// PATCH /api/admin/donations/:id/status
// ------------------------------------------------------

router.patch(
    "/donations/:id/status",
    updateAdminDonationStatus
);


// ======================================================
// EXPORT ROUTER
// ======================================================

export default router;