import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    FaTags,
    FaCreditCard,
    FaFileInvoice,
    FaBookOpen,
    FaComments,
    FaBuilding,
    FaStore,
    FaCommentsDollar,
    FaBell,
    FaPercent,
    FaBullhorn,
    FaChartLine,
    FaLifeRing,
    FaHistory,
    FaUserCog,
    FaKey,
    FaCog,
    FaMapMarkerAlt,
    FaPlus,
    FaCheck,
    FaTrash,
    FaSearch,
    FaRupeeSign,
    FaBoxOpen,
    FaCheckCircle,
    FaTimesCircle,
    FaClock,
    FaArrowLeft,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";
import api from "../../services/api";
import "./AdminCommon.css";

const moduleConfigs = {
    "/admin/categories": {
        title: "Product & Therapy Categories",
        subtitle: "Manage categories for speech, motor, sensory, and educational products.",
        icon: <FaTags />,
        iconType: "categories",
        defaultItems: [
            { id: 1, name: "Speech & Language Aids", count: "48 items", status: "Active", type: "Speech Therapy" },
            { id: 2, name: "Sensory & Autism Toys", count: "120 items", status: "Active", type: "Sensory Integration" },
            { id: 3, name: "Motor Skills & Physiotherapy", count: "65 items", status: "Active", type: "Physical Therapy" },
            { id: 4, name: "ADHD Learning Materials", count: "34 items", status: "Active", type: "Cognitive Focus" },
            { id: 5, name: "Adaptive Equipment & Daily Aids", count: "29 items", status: "Active", type: "Daily Living" },
        ],
        stats: [
            { label: "Total Categories", value: "5", color: "blue", icon: <FaTags /> },
            { label: "Active Categories", value: "5", color: "green", icon: <FaCheckCircle /> },
            { label: "Therapy & Sensory Items", value: "296+", color: "purple", icon: <FaBoxOpen /> },
            { label: "Catalog Status", value: "100% Synced", color: "amber", icon: <FaChartLine /> },
        ]
    },
    "/admin/payments": {
        title: "Payment Gateway & Transactions",
        subtitle: "Monitor marketplace, consultation, and donation transactions.",
        icon: <FaCreditCard />,
        iconType: "payments",
        defaultItems: [
            { id: 1, name: "TXN-98432 - Therapy Kit Purchase", count: "₹2,499", status: "Completed", method: "Razorpay / UPI" },
            { id: 2, name: "TXN-98433 - Speech Consultation", count: "₹800", status: "Completed", method: "Credit Card" },
            { id: 3, name: "TXN-98434 - Rural Therapy Sponsor", count: "₹5,000", status: "Completed", method: "Net Banking" },
            { id: 4, name: "TXN-98435 - Occupational Evaluation", count: "₹1,200", status: "Completed", method: "UPI / PhonePe" },
            { id: 5, name: "TXN-98436 - Sensory Mat Bundle", count: "₹1,850", status: "Pending", method: "UPI / GooglePay" },
        ],
        stats: [
            { label: "Total Processed Volume", value: "₹11,349", color: "green", icon: <FaRupeeSign /> },
            { label: "Completed Transactions", value: "4", color: "blue", icon: <FaCheckCircle /> },
            { label: "Payment Gateway", value: "Razorpay Live", color: "purple", icon: <FaCreditCard /> },
            { label: "Transaction Success Rate", value: "99.8%", color: "amber", icon: <FaChartLine /> },
        ]
    },
    "/admin/invoices": {
        title: "GST Invoices & Billing",
        subtitle: "Official GST receipts and billing records for parent purchases and services.",
        icon: <FaFileInvoice />,
        defaultItems: [
            { id: 1, name: "INV-2026-001 - Parent Order #1042", count: "₹3,150", status: "Generated" },
            { id: 2, name: "INV-2026-002 - Doctor Booking #491", count: "₹1,500", status: "Generated" },
            { id: 3, name: "INV-2026-003 - Donor Receipt #89", count: "₹10,000", status: "80G Compliant" },
        ]
    },
    "/admin/learning": {
        title: "Parent Learning Center",
        subtitle: "Articles, clinical guides, video walkthroughs, and webinar schedules.",
        icon: <FaBookOpen />,
        defaultItems: [
            { id: 1, name: "Early Milestones in Speech Development", count: "Article (Hindi / Eng)", status: "Published" },
            { id: 2, name: "Sensory Integration at Home", count: "Video Guide (12 min)", status: "Published" },
            { id: 3, name: "Positive Behavioral Support for ADHD", count: "Masterclass", status: "Scheduled" },
            { id: 4, name: "How to Use PECS Communication Cards", count: "Parent Handbook", status: "Published" },
        ]
    },
    "/admin/community": {
        title: "Parent & Caregiver Community",
        subtitle: "Moderate discussions, support circles, and expert Q&A sessions.",
        icon: <FaComments />,
        defaultItems: [
            { id: 1, name: "Speech Delay Support Circle (Delhi/NCR)", count: "340 Parents", status: "Active" },
            { id: 2, name: "Sensory Friendly Activities Exchange", count: "512 Parents", status: "Active" },
            { id: 3, name: "Navigating Inclusive School Admissions", count: "198 Parents", status: "Active" },
        ]
    },
    "/admin/ngos": {
        title: "Partner NGOs & Rural Foundations",
        subtitle: "Coordinate therapy aid distribution, subsidies, and free screening camps.",
        icon: <FaBuilding />,
        defaultItems: [
            { id: 1, name: "National Rural Child Care Foundation", count: "District Outreach: 14", status: "Verified Partner" },
            { id: 2, name: "Samarth Special Education Trust", count: "Centers: 6", status: "Verified Partner" },
            { id: 3, name: "Akshay Child Development Society", count: "Subsidized Sessions: 120", status: "Active" },
        ]
    },
    "/admin/used-marketplace": {
        title: "Pre-Loved / Refurbished Therapy Gear",
        subtitle: "Affordable pre-owned therapy swings, walkers, and adaptive chairs.",
        icon: <FaStore />,
        defaultItems: [
            { id: 1, name: "Sensory Pod Swing (Pre-Loved, Mint)", count: "₹1,800 (MRP ₹4,500)", status: "Verified" },
            { id: 2, name: "Pediatric Posterior Walker (Size S)", count: "₹4,200 (MRP ₹11,000)", status: "Available" },
            { id: 3, name: "Weighted Compression Vest 3-5 Yrs", count: "₹650 (MRP ₹1,600)", status: "Reserved" },
        ]
    },
    "/admin/reviews": {
        title: "Marketplace & Professional Reviews",
        subtitle: "Moderate parent feedback on therapists, doctors, and therapy kits.",
        icon: <FaCommentsDollar />,
        defaultItems: [
            { id: 1, name: "Dr. Ananya Roy - Speech Therapist Review (5★)", count: "'Remarkable progress with speech delay'", status: "Approved" },
            { id: 2, name: "Sensory Stepping Stones Review (5★)", count: "'Excellent build quality and grip'", status: "Approved" },
        ]
    },
    "/admin/notifications": {
        title: "Platform Broadcasts & Push Alerts",
        subtitle: "Send appointment reminders, screening follow-ups, and health alerts.",
        icon: <FaBell />,
        defaultItems: [
            { id: 1, name: "Appointment Confirmation & Video Link SMS", count: "Automated Trigger", status: "Active" },
            { id: 2, name: "Free Speech Delay Screening Camp Announcement", count: "Target: Rural Parents", status: "Sent" },
        ]
    },
    "/admin/coupons": {
        title: "Discount Codes & Subsidies",
        subtitle: "Manage economic vouchers and rural therapy product subsidies.",
        icon: <FaPercent />,
        defaultItems: [
            { id: 1, name: "CAREBRIDGE100 - First Consultation Subsidy", count: "₹500 Off", status: "Active" },
            { id: 2, name: "RURALCARE - 50% Therapy Product Discount", count: "50% Off", status: "Active" },
        ]
    },
    "/admin/banners": {
        title: "Promotional & Awareness Banners",
        subtitle: "Manage awareness campaigns displayed on parent home and marketplace.",
        icon: <FaBullhorn />,
        defaultItems: [
            { id: 1, name: "Early Intervention Matters: Screen Today", count: "Homepage Hero", status: "Live" },
            { id: 2, name: "Alibaba Direct: Affordable Sensory Toys", count: "Shop Header", status: "Live" },
        ]
    },
    "/admin/support": {
        title: "Help Desk & Parent Support Tickets",
        subtitle: "Respond to order questions, appointment reschedules, and screening assistance.",
        icon: <FaLifeRing />,
        defaultItems: [
            { id: 1, name: "TKT-401 - Assistance with Video Upload", count: "Assigned: Support Agent", status: "Open" },
            { id: 2, name: "TKT-402 - Reschedule Dr. Sharma Consultation", count: "Assigned: Scheduling Desk", status: "In Progress" },
            { id: 3, name: "TKT-399 - Tracking #981 Delivery Inquiry", count: "Shipped via Bluedart", status: "Resolved" },
        ]
    },
    "/admin/audit-logs": {
        title: "System Audit Logs & Security",
        subtitle: "Immutable log of all administrative actions, approvals, and credential changes.",
        icon: <FaHistory />,
        defaultItems: [
            { id: 1, name: "Admin approved Alibaba product suggestion: Speech Flashcards", count: "Admin ID: 101", status: "Logged" },
            { id: 2, name: "Doctor verified: Dr. Vikram Malhotra (Pediatric Neuro)", count: "Admin ID: 101", status: "Logged" },
            { id: 3, name: "AI Catalog Auto-Update Audit executed successfully", count: "System Cron", status: "Logged" },
        ]
    },
    "/admin/admin-users": {
        title: "Admin Team & Role Management",
        subtitle: "Manage authorized administrative personnel and access tiers.",
        icon: <FaUserCog />,
        defaultItems: [
            { id: 1, name: "Lead Administrator (Superadmin)", count: "admin@carebridge.org", status: "Active" },
            { id: 2, name: "Clinical Verification Officer", count: "clinical@carebridge.org", status: "Active" },
            { id: 3, name: "Marketplace & Inventory Manager", count: "catalog@carebridge.org", status: "Active" },
        ]
    },
    "/admin/permissions": {
        title: "Role-Based Access Control (RBAC)",
        subtitle: "Configure granular permissions for therapists, doctors, admins, and caregivers.",
        icon: <FaKey />,
        defaultItems: [
            { id: 1, name: "Admin: Full System & Financial Access", count: "Read / Write / Delete", status: "Enforced" },
            { id: 2, name: "Therapist: Consultation & Clinical Records", count: "Patient Scoped", status: "Enforced" },
            { id: 3, name: "Parent: Child Profile & Marketplace", count: "Family Scoped", status: "Enforced" },
        ]
    },
    "/admin/locations": {
        title: "Service Coverage & Centers",
        subtitle: "Manage affiliated physical clinics, sensory gyms, and rural delivery hubs.",
        icon: <FaMapMarkerAlt />,
        defaultItems: [
            { id: 1, name: "CareBridge Regional Hub - New Delhi", count: "Pin Codes: 110001 - 110096", status: "Active Hub" },
            { id: 2, name: "CareBridge Regional Hub - Mumbai", count: "Pin Codes: 400001 - 400104", status: "Active Hub" },
            { id: 3, name: "Rural Outreach Mobile Van - Rajasthan Sector 3", count: "32 Panchayats", status: "Active Camp" },
        ]
    },
    "/admin/settings": {
        title: "Platform Configuration & AI Settings",
        subtitle: "Configure Gemini API keys, marketplace commission rates, and notification channels.",
        icon: <FaCog />,
        defaultItems: [
            { id: 1, name: "Gemini Model: gemini-3.1-flash-lite / gemini-3.8-flash", count: "Active", status: "Operational" },
            { id: 2, name: "Marketplace Margin Model: Alibaba Wholesale + 35% Mark-up", count: "INR Currency", status: "Enforced" },
            { id: 3, name: "Parent Screening Privacy: HIPAA & Child DPDP Compliant", count: "Encrypted Storage", status: "Active" },
        ]
    }
};

const AdminSubmodule = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const config = moduleConfigs[location.pathname] || {
        title: "CareBridge Administration",
        subtitle: "Manage platform operations, security, and healthcare services.",
        icon: <FaCog />,
        defaultItems: []
    };

    const isCategories = location.pathname === "/admin/categories";
    const isPayments = location.pathname === "/admin/payments";

    const [items, setItems] = useState(config.defaultItems);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [newItemName, setNewItemName] = useState("");
    const [newItemCount, setNewItemCount] = useState("");
    const [newItemStatus, setNewItemStatus] = useState("Active");
    const [newItemType, setNewItemType] = useState("Therapy");
    const [showAddModal, setShowAddModal] = useState(false);
    const [loading, setLoading] = useState(false);

    // Load backend data if available for categories or payments
    const loadBackendData = useCallback(async () => {
        try {
            if (isCategories) {
                const res = await api.get("/categories");
                if (res.data?.success && Array.isArray(res.data?.data) && res.data.data.length > 0) {
                    const formatted = res.data.data.map((cat, idx) => ({
                        id: cat._id || idx + 1,
                        name: cat.name,
                        count: cat.description || "Active Category",
                        status: cat.isActive !== false ? "Active" : "Inactive",
                        type: cat.googleProductCategory?.name || "Therapy Products",
                    }));
                    setItems(formatted);
                    return;
                }
            } else if (isPayments) {
                const res = await api.get("/orders");
                if (res.data?.success && Array.isArray(res.data?.orders) && res.data.orders.length > 0) {
                    const formatted = res.data.orders.map((ord, idx) => ({
                        id: ord._id || idx + 1,
                        name: `ORD-${String(ord._id || "").slice(-6).toUpperCase()} - ${ord.items?.[0]?.name || "CareBridge Order"}`,
                        count: `₹${Number(ord.totalAmount || ord.total || 0).toLocaleString("en-IN")}`,
                        status: ord.paymentStatus || ord.status || "Completed",
                        method: ord.paymentMethod || "Razorpay / UPI",
                    }));
                    setItems(formatted);
                    return;
                }
            }
            setItems(config.defaultItems);
        } catch {
            setItems(config.defaultItems);
        }
    }, [isCategories, isPayments, config.defaultItems]);

    useEffect(() => {
        setSearchTerm("");
        setStatusFilter("all");
        loadBackendData();
    }, [location.pathname, loadBackendData]);

    const filteredItems = items.filter(item => {
        const matchesSearch =
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.count && item.count.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (item.type && item.type.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (item.method && item.method.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesStatus =
            statusFilter === "all" ||
            item.status.toLowerCase() === statusFilter.toLowerCase();

        return matchesSearch && matchesStatus;
    });

    const handleAddItem = async (e) => {
        e.preventDefault();
        if (!newItemName.trim()) return;

        const newItem = {
            id: Date.now(),
            name: newItemName.trim(),
            count: newItemCount.trim() || (isCategories ? "0 items" : isPayments ? "₹1,000" : "Configured"),
            status: newItemStatus,
            type: newItemType,
            method: newItemType,
        };

        // If categories, attempt saving to backend
        if (isCategories) {
            try {
                await api.post("/categories", {
                    name: newItemName.trim(),
                    description: newItemCount.trim() || "Administrative Category",
                    isActive: newItemStatus === "Active",
                });
            } catch {
                // Keep local state
            }
        }

        setItems([newItem, ...items]);
        setNewItemName("");
        setNewItemCount("");
        setNewItemStatus("Active");
        setShowAddModal(false);
    };

    const handleDeleteItem = (id) => {
        setItems(items.filter(item => item.id !== id));
    };

    // Calculate dynamic stats
    const dynamicStats = config.stats || [
        { label: "Total Records", value: String(items.length), color: "blue", icon: config.icon },
        { label: "Active Records", value: String(items.filter(i => i.status.toLowerCase().includes("active") || i.status.toLowerCase().includes("completed") || i.status.toLowerCase().includes("verified")).length), color: "green", icon: <FaCheckCircle /> },
        { label: "System Status", value: "Operational", color: "purple", icon: <FaChartLine /> },
        { label: "Last Sync", value: "Realtime", color: "amber", icon: <FaClock /> },
    ];

    return (
        <div className="admin-page-container">
            <AdminSidebar />

            <div className="admin-main-content">
                {/* BACK BUTTON */}
                <button
                    type="button"
                    className="admin-btn admin-btn-secondary admin-btn-sm"
                    style={{ marginBottom: "16px" }}
                    onClick={() => navigate("/admin-dashboard")}
                >
                    <FaArrowLeft /> Back to Dashboard
                </button>

                {/* MODULE HEADER */}
                <div className="admin-module-header">
                    <div className="module-title-group">
                        <div className={`module-icon-box ${config.iconType || ""}`}>{config.icon}</div>
                        <div>
                            <h1>{config.title}</h1>
                            <p>{config.subtitle}</p>
                        </div>
                    </div>

                    <div className="header-actions">
                        <button
                            className="admin-btn admin-btn-primary"
                            onClick={() => setShowAddModal(true)}
                        >
                            <FaPlus /> {isCategories ? "Add Category" : isPayments ? "Record Transaction" : "Add New Record"}
                        </button>
                    </div>
                </div>

                {/* STATS CARDS */}
                <div className="module-stat-grid">
                    {dynamicStats.map((stat, i) => (
                        <div key={i} className="module-stat-card">
                            <div className={`stat-card-icon ${stat.color}`}>
                                {stat.icon}
                            </div>
                            <div className="stat-card-info">
                                <span className="stat-card-label">{stat.label}</span>
                                <strong className="stat-card-value">{stat.value}</strong>
                            </div>
                        </div>
                    ))}
                </div>

                {/* TOOLBAR */}
                <div className="admin-toolbar">
                    <div className="search-box">
                        <FaSearch />
                        <input
                            type="text"
                            placeholder={isCategories ? "Search categories, therapies..." : isPayments ? "Search transactions, amounts, payment methods..." : "Search records or statuses..."}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="toolbar-controls">
                        <select
                            className="filter-select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">All Statuses</option>
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                            <option value="pending">Pending</option>
                            <option value="inactive">Inactive</option>
                        </select>

                        <span className="badge badge-active">{filteredItems.length} Records</span>
                    </div>
                </div>

                {/* TABLE */}
                <div className="admin-table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>{isCategories ? "Category Name" : isPayments ? "Transaction / Order Ref" : "Name / Title"}</th>
                                <th>{isCategories ? "Product Count / Scope" : isPayments ? "Amount" : "Details"}</th>
                                {isPayments && <th>Payment Method</th>}
                                <th>Status</th>
                                <th style={{ textAlign: "right" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredItems.length === 0 ? (
                                <tr>
                                    <td colSpan={isPayments ? 6 : 5} className="empty-state">
                                        No matching records found.
                                    </td>
                                </tr>
                            ) : (
                                filteredItems.map((item, idx) => (
                                    <tr key={item.id}>
                                        <td style={{ color: "#94a3b8", fontWeight: "600" }}>{idx + 1}</td>
                                        <td>
                                            <div className="table-item-cell">
                                                <div className={`table-item-icon ${isPayments ? "payment" : ""}`}>
                                                    {isCategories ? <FaTags /> : isPayments ? <FaCreditCard /> : config.icon}
                                                </div>
                                                <div>
                                                    <span className="table-item-title">{item.name}</span>
                                                    {item.type && <span className="table-item-sub">{item.type}</span>}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <strong style={{ color: isPayments ? "#059669" : "#1e293b", fontSize: isPayments ? "14px" : "13px" }}>
                                                {item.count}
                                            </strong>
                                        </td>
                                        {isPayments && (
                                            <td>
                                                <span style={{ fontSize: "12px", color: "#64748b" }}>
                                                    {item.method || "Razorpay"}
                                                </span>
                                            </td>
                                        )}
                                        <td>
                                            <span className={`badge ${
                                                item.status.toLowerCase().includes("active") ||
                                                item.status.toLowerCase().includes("completed") ||
                                                item.status.toLowerCase().includes("verified") ||
                                                item.status.toLowerCase().includes("operational")
                                                    ? "badge-active"
                                                    : item.status.toLowerCase().includes("pending") ||
                                                      item.status.toLowerCase().includes("scheduled")
                                                    ? "badge-pending"
                                                    : "badge-inactive"
                                            }`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: "right" }}>
                                            <button
                                                className="admin-btn admin-btn-danger admin-btn-sm"
                                                onClick={() => handleDeleteItem(item.id)}
                                                title="Delete record"
                                            >
                                                <FaTrash />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* ADD MODAL */}
                {showAddModal && (
                    <div className="admin-modal-overlay">
                        <div className="admin-modal-card">
                            <div className="admin-modal-header">
                                <h3>{isCategories ? "Add Therapy / Product Category" : isPayments ? "Record New Payment Transaction" : "Add Administrative Record"}</h3>
                                <button className="modal-close-btn" onClick={() => setShowAddModal(false)}>✕</button>
                            </div>
                            <form onSubmit={handleAddItem}>
                                <div className="form-group">
                                    <label>{isCategories ? "Category Name *" : isPayments ? "Payer / Transaction Title *" : "Record Title *"}</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder={isCategories ? "e.g. Fine Motor Skills Toys" : isPayments ? "e.g. TXN-1002 - Speech Assessment" : "Enter record name"}
                                        value={newItemName}
                                        onChange={(e) => setNewItemName(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>{isCategories ? "Product Count or Details" : isPayments ? "Amount (₹) *" : "Specification / Value"}</label>
                                    <input
                                        type="text"
                                        placeholder={isCategories ? "e.g. 50 items" : isPayments ? "e.g. ₹1,500" : "Enter details"}
                                        value={newItemCount}
                                        onChange={(e) => setNewItemCount(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Status</label>
                                    <select
                                        value={newItemStatus}
                                        onChange={(e) => setNewItemStatus(e.target.value)}
                                    >
                                        <option value="Active">Active / Completed</option>
                                        <option value="Pending">Pending / Processing</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>

                                {isPayments && (
                                    <div className="form-group">
                                        <label>Payment Method</label>
                                        <select
                                            value={newItemType}
                                            onChange={(e) => setNewItemType(e.target.value)}
                                        >
                                            <option value="UPI / Razorpay">UPI / Razorpay</option>
                                            <option value="Credit / Debit Card">Credit / Debit Card</option>
                                            <option value="Net Banking">Net Banking</option>
                                            <option value="Cash / Offline">Cash / Offline</option>
                                        </select>
                                    </div>
                                )}

                                <div className="modal-actions">
                                    <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setShowAddModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="admin-btn admin-btn-primary">
                                        Save Record
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminSubmodule;
