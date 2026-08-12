import { useEffect, useState } from "react";
import {
    FaRobot,
    FaSearch,
    FaCheck,
    FaTimes,
    FaEdit,
    FaTrash,
    FaBoxOpen,
    FaStar,
    FaExclamationTriangle,
    FaChartLine,
    FaTags,
    FaChild,
    FaHome,
    FaUsers,
    FaUserCheck,
    FaCalendarCheck,
    FaShoppingCart,
    FaUserNurse,
    FaUserMd,
    FaUserShield,
    FaSignOutAlt,
    FaClock,
    FaSyncAlt,
} from "react-icons/fa";

import { Link, useNavigate } from "react-router-dom";

import api from "../../services/api";

import "./AIProductApproval.css";
import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";


const conditions = [
    "Speech Therapy",
    "Autism Support",
    "Cerebral Palsy",
    "ADHD Support",
    "Sensory Needs",
];

function AIProductApproval() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);

    const [suggestions, setSuggestions] = useState([]);

    const [condition, setCondition] = useState("");

    const [categoryId, setCategoryId] = useState("");

    const [keywords, setKeywords] = useState("");

    const [autoUpdating, setAutoUpdating] = useState(false);

    const [auditReport, setAuditReport] = useState(null);

    const [showAuditModal, setShowAuditModal] = useState(false);

    const [loading, setLoading] = useState(false);

    const [searching, setSearching] = useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");

    const [filter, setFilter] = useState("pending");

    const [editingId, setEditingId] = useState(null);

    const [editForm, setEditForm] = useState({
        name: "",
        description: "",
        price: "",
        stock: 0,
        category: "",
        adminNotes: "",
    });

    /* =====================================================
       LOAD CATEGORIES + SUGGESTIONS
    ===================================================== */

    useEffect(() => {
        loadCategories();
        loadSuggestions();
    }, []);

    /* =====================================================
       LOAD CATEGORIES
    ===================================================== */

    const loadCategories = async () => {
        try {
            const response = await api.get("/categories");

            setCategories(response.data.data || []);
        } catch (err) {
            console.error("CATEGORY ERROR:", err);

            setError(
                "Unable to load product categories."
            );
        }
    };

    /* =====================================================
       LOAD SUGGESTIONS
    ===================================================== */

    const loadSuggestions = async () => {
        try {
            setLoading(true);

            const response = await api.get(
                "/admin/ai-products",
                {
                    params: {
                        status: filter,
                    },
                }
            );

            setSuggestions(
                response.data.data || []
            );
        } catch (err) {
            console.error(
                "SUGGESTION ERROR:",
                err
            );

            setError(
                err.response?.data?.message ||
                    "Unable to load AI suggestions."
            );
        } finally {
            setLoading(false);
        }
    };

    /* =====================================================
       FILTER CHANGE
    ===================================================== */

    useEffect(() => {
        loadSuggestions();
    }, [filter]);

    /* =====================================================
       AI SEARCH
    ===================================================== */

    const handleAISearch = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!condition) {
            setError(
                "Please select a condition."
            );

            return;
        }

        if (!categoryId) {
            setError(
                "Please select a category."
            );

            return;
        }

        try {
            setSearching(true);

            const response = await api.post(
                "/admin/ai-products/search",
                {
                    condition,
                    categoryId,
                    keywords,
                }
            );

            setSuccess(
                response.data.message ||
                    "AI suggestions generated from Alibaba wholesale catalog."
            );

            await loadSuggestions();
        } catch (err) {
            console.error(
                "AI SEARCH ERROR:",
                err
            );

            setError(
                err.response?.data?.message ||
                    "AI product search failed."
            );
        } finally {
            setSearching(false);
        }
    };

    /* =====================================================
       AI AUTO-UPDATE AUDIT
    ===================================================== */

    const handleRunAutoUpdate = async () => {
        try {
            setAutoUpdating(true);
            setError("");
            setSuccess("");

            const response = await api.post(
                "/admin/ai-products/auto-update"
            );

            if (response.data.success) {
                setAuditReport(response.data.auditReport);
                setShowAuditModal(true);
                setSuccess(
                    response.data.message ||
                        "AI Automated Catalog & Pricing Audit completed."
                );
                await loadSuggestions();
            }
        } catch (err) {
            console.error("AUTO-UPDATE ERROR:", err);
            setError(
                err.response?.data?.message ||
                    "Failed to run AI Auto-Update Audit."
            );
        } finally {
            setAutoUpdating(false);
        }
    };

    /* =====================================================
       APPROVE
    ===================================================== */

    const handleApprove = async (suggestion) => {

        // Warn if marked as duplicate but still allow admin to override
        if (suggestion.duplicateCheck?.isDuplicate) {
            const proceed = window.confirm(
                "⚠️ This product is flagged as a possible duplicate.\n\nA similar product already exists in the marketplace.\n\nDo you still want to approve it?"
            );
            if (!proceed) return;
        }

        const price = window.prompt(
            "Enter final selling price:",
            suggestion.suggestedSellingPrice
        );

        if (
            price === null ||
            price === ""
        ) {
            return;
        }

        const stock = window.prompt(
            "Enter initial stock:",
            "10"
        );

        if (
            stock === null ||
            stock === ""
        ) {
            return;
        }

        try {
            setError("");
            setSuccess("");

            const response = await api.put(
                `/admin/ai-products/${suggestion._id}/approve`,
                {
                    price: Number(price),
                    stock: Number(stock),
                    category:
                        suggestion.category?._id ||
                        suggestion.category,
                }
            );

            setSuccess(
                response.data.message ||
                    "Product approved successfully."
            );

            await loadSuggestions();
        } catch (err) {
            console.error(
                "APPROVE ERROR:",
                err
            );

            setError(
                err.response?.data?.message ||
                    "Unable to approve product."
            );
        }
    };


    /* =====================================================
       REJECT
    ===================================================== */

    const handleReject = async (suggestion) => {
        const reason = window.prompt(
            "Enter rejection reason:",
            "Product does not meet marketplace requirements."
        );

        if (reason === null) {
            return;
        }

        try {
            setError("");
            setSuccess("");

            const response = await api.put(
                `/admin/ai-products/${suggestion._id}/reject`,
                {
                    adminNotes: reason,
                }
            );

            setSuccess(
                response.data.message ||
                    "Product rejected."
            );

            await loadSuggestions();
        } catch (err) {
            console.error(
                "REJECT ERROR:",
                err
            );

            setError(
                err.response?.data?.message ||
                    "Unable to reject product."
            );
        }
    };

    /* =====================================================
       DELETE
    ===================================================== */

    const handleDelete = async (suggestion) => {
        const confirmed = window.confirm(
            "Delete this AI suggestion permanently?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(
                `/admin/ai-products/${suggestion._id}`
            );

            setSuccess(
                "AI suggestion deleted."
            );

            await loadSuggestions();
        } catch (err) {
            console.error(
                "DELETE ERROR:",
                err
            );

            setError(
                err.response?.data?.message ||
                    "Unable to delete suggestion."
            );
        }
    };

    /* =====================================================
       EDIT
    ===================================================== */

    const startEdit = (suggestion) => {
        setEditingId(suggestion._id);

        setEditForm({
            name: suggestion.name || "",

            description:
                suggestion.description || "",

            price:
                suggestion.suggestedSellingPrice ||
                "",

            stock: 0,

            category:
                suggestion.category?._id || "",

            adminNotes:
                suggestion.adminNotes || "",
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    /* =====================================================
       SAVE EDIT
    ===================================================== */

    const saveEdit = async (suggestion) => {
        try {
            setError("");
            setSuccess("");

            const response = await api.put(
                `/admin/ai-products/${suggestion._id}`,
                {
                    name: editForm.name,

                    description:
                        editForm.description,

                    suggestedSellingPrice:
                        Number(editForm.price),

                    category:
                        editForm.category,

                    adminNotes:
                        editForm.adminNotes,
                }
            );

            setSuccess(
                response.data.message ||
                    "Suggestion updated."
            );

            setEditingId(null);

            await loadSuggestions();
        } catch (err) {
            console.error(
                "EDIT ERROR:",
                err
            );

            setError(
                err.response?.data?.message ||
                    "Unable to update suggestion."
            );
        }
    };

    /* =====================================================
       CANCEL EDIT
    ===================================================== */

    const cancelEdit = () => {
        setEditingId(null);
    };

    /* =====================================================
       STATUS BADGE
    ===================================================== */

    const getStatusClass = (status) => {
        if (status === "approved") {
            return "status-approved";
        }

        if (status === "rejected") {
            return "status-rejected";
        }

        return "status-pending";
    };

    /* =====================================================
       LOGOUT
    ===================================================== */

    const handleLogout = () => {
        localStorage.removeItem("ccb_token");
        localStorage.removeItem("ccb_user");

        navigate("/login");
    };

    return (
        <div className="admin-dashboard ai-admin-page">

            {/* =================================================
                ADMIN SIDEBAR
            ================================================= */}

            <AdminSidebar />

            {/* =================================================
                MAIN ADMIN CONTENT
            ================================================= */}

            <main className="admin-main ai-product-main">

                {/* =================================================
                    ADMIN HEADER
                ================================================= */}

                <header className="admin-header">

                    <div>

                        <div className="admin-page-title-row">

                            <div className="admin-page-title-icon">
                                <FaRobot />
                            </div>

                            <div>

                                <h1>
                                    AI Product Approval
                                </h1>

                                <p>
                                    Review, analyze and approve
                                    AI-generated marketplace products.
                                </p>

                            </div>

                        </div>

                    </div>

                    <div className="admin-header-right">

                        <div className="admin-profile">

                            <div className="admin-profile-icon">
                                <FaUserShield />
                            </div>

                            <div>

                                <strong>
                                    Administrator
                                </strong>

                                <span>
                                    Admin
                                </span>

                            </div>

                        </div>

                    </div>

                </header>

                {/* =================================================
                    ALERTS
                ================================================= */}

                {error && (
                    <div className="admin-ai-alert admin-ai-error">

                        <FaExclamationTriangle />

                        <span>
                            {error}
                        </span>

                        <button
                            onClick={() =>
                                setError("")
                            }
                        >
                            ×
                        </button>

                    </div>
                )}

                {success && (
                    <div className="admin-ai-alert admin-ai-success">

                        <FaCheck />

                        <span>
                            {success}
                        </span>

                        <button
                            onClick={() =>
                                setSuccess("")
                            }
                        >
                            ×
                        </button>

                    </div>
                )}

                {/* =================================================
                    ADMIN INTRO / SUMMARY
                ================================================= */}

                <section className="admin-ai-summary">

                    <div className="admin-ai-summary-icon">
                        <FaRobot />
                    </div>

                    <div>

                        <span>
                            ADMINISTRATION • AI MARKETPLACE
                        </span>

                        <h2>
                            AI Product Approval Center
                        </h2>

                        <p>
                            Use AI-assisted product discovery,
                            review product suitability, identify
                            duplicate listings, and approve
                            products before they are published
                            to the CareBridge marketplace.
                        </p>

                    </div>

                </section>

                {/* =================================================
                    AI PRODUCT FINDER
                ================================================= */}

                <section className="admin-section">

                    <div className="section-title">

                        <div>

                            <h2>
                                AI Product Finder
                            </h2>

                            <p>
                                Generate product suggestions
                                for administrative review.
                            </p>

                        </div>

                        <div className="admin-section-icon">
                            <FaSearch />
                        </div>

                    </div>

                    <div className="admin-ai-finder-card">

                        <form
                            className="admin-ai-finder-form"
                            onSubmit={handleAISearch}
                        >

                            <div className="admin-ai-form-group">

                                <label>
                                    Condition / Therapy Area
                                </label>

                                <select
                                    value={condition}
                                    onChange={(e) =>
                                        setCondition(
                                            e.target.value
                                        )
                                    }
                                >

                                    <option value="">
                                        Select condition
                                    </option>

                                    {conditions.map(
                                        (item) => (
                                            <option
                                                key={item}
                                                value={item}
                                            >
                                                {item}
                                            </option>
                                        )
                                    )}

                                </select>

                            </div>

                            <div className="admin-ai-form-group">

                                <label>
                                    Marketplace Category
                                </label>

                                <select
                                    value={categoryId}
                                    onChange={(e) =>
                                        setCategoryId(
                                            e.target.value
                                        )
                                    }
                                >

                                    <option value="">
                                        Select category
                                    </option>

                                    {categories.map(
                                        (category) => (
                                            <option
                                                key={
                                                    category._id
                                                }
                                                value={
                                                    category._id
                                                }
                                            >
                                                {
                                                    category.name
                                                }
                                            </option>
                                        )
                                    )}

                                </select>

                            </div>

                            <div className="admin-ai-form-group">

                                <label>
                                    Keywords / Custom Needs (Optional)
                                </label>

                                <input
                                    type="text"
                                    value={keywords}
                                    onChange={(e) =>
                                        setKeywords(e.target.value)
                                    }
                                    placeholder="e.g. Weighted lap pad, Sensory chew toy, Orthotic walker..."
                                />

                            </div>

                            <div className="admin-ai-form-actions">

                                <button
                                    type="submit"
                                    className="admin-ai-search-btn"
                                    disabled={searching || autoUpdating}
                                >

                                    <FaRobot />

                                    {searching
                                        ? "AI Searching Alibaba..."
                                        : "Find Products with AI"}

                                </button>

                                <button
                                    type="button"
                                    className="admin-ai-autoupdate-btn"
                                    onClick={handleRunAutoUpdate}
                                    disabled={searching || autoUpdating}
                                    title="Perform automated platform audit on catalog, pricing, and stock"
                                >

                                    <FaSyncAlt className={autoUpdating ? "spin" : ""} />

                                    {autoUpdating
                                        ? "Running Audit..."
                                        : "Run AI Auto-Update Audit"}

                                </button>

                            </div>

                        </form>

                    </div>

                </section>

                {/* =================================================
                    WORKFLOW
                ================================================= */}

                <section className="admin-section">

                    <div className="section-title">

                        <div>

                            <h2>
                                Approval Workflow
                            </h2>

                            <p>
                                AI assists the process while
                                final publication remains under
                                administrator control.
                            </p>

                        </div>

                    </div>

                    <div className="admin-ai-workflow">

                        <div className="admin-workflow-step">

                            <span>
                                1
                            </span>

                            <div>

                                <strong>
                                    AI Finder
                                </strong>

                                <small>
                                    Finds potential products
                                </small>

                            </div>

                        </div>

                        <div className="admin-workflow-line" />

                        <div className="admin-workflow-step">

                            <span>
                                2
                            </span>

                            <div>

                                <strong>
                                    AI Analysis
                                </strong>

                                <small>
                                    Analyzes relevance
                                </small>

                            </div>

                        </div>

                        <div className="admin-workflow-line" />

                        <div className="admin-workflow-step">

                            <span>
                                3
                            </span>

                            <div>

                                <strong>
                                    Duplicate Check
                                </strong>

                                <small>
                                    Checks marketplace
                                </small>

                            </div>

                        </div>

                        <div className="admin-workflow-line" />

                        <div className="admin-workflow-step">

                            <span>
                                4
                            </span>

                            <div>

                                <strong>
                                    Admin Approval
                                </strong>

                                <small>
                                    Final human review
                                </small>

                            </div>

                        </div>

                    </div>

                </section>

                {/* =================================================
                    REVIEW QUEUE
                ================================================= */}

                <section className="admin-section">

                    <div className="section-title admin-review-title">

                        <div>

                            <h2>
                                Product Review Queue
                            </h2>

                            <p>
                                Review AI-generated products
                                before marketplace publication.
                            </p>

                        </div>

                        <div className="admin-review-filters">

                            <button
                                className={
                                    filter === "pending"
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    setFilter(
                                        "pending"
                                    )
                                }
                            >
                                Pending
                            </button>

                            <button
                                className={
                                    filter === "approved"
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    setFilter(
                                        "approved"
                                    )
                                }
                            >
                                Approved
                            </button>

                            <button
                                className={
                                    filter === "rejected"
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    setFilter(
                                        "rejected"
                                    )
                                }
                            >
                                Rejected
                            </button>

                        </div>

                    </div>

                    {/* =================================================
                        LOADING
                    ================================================= */}

                    {loading ? (

                        <div className="admin-ai-loading">

                            <div className="admin-ai-spinner" />

                            <h3>
                                Loading AI Suggestions
                            </h3>

                            <p>
                                Please wait while product
                                suggestions are loaded.
                            </p>

                        </div>

                    ) : suggestions.length === 0 ? (

                        <div className="admin-ai-empty">

                            <FaBoxOpen />

                            <h3>
                                No {filter} suggestions
                            </h3>

                            <p>
                                Use the AI Product Finder
                                above to generate new
                                product suggestions.
                            </p>

                        </div>

                    ) : (

                        <div className="admin-suggestion-grid">

                            {suggestions.map(
                                (suggestion) => (

                                    <article
                                        className="admin-suggestion-card"
                                        key={
                                            suggestion._id
                                        }
                                    >

                                        {/* CARD HEADER */}

                                        <div className="admin-suggestion-top">

                                            <span
                                                className={`admin-status-badge ${getStatusClass(
                                                    suggestion.status
                                                )}`}
                                            >
                                                {
                                                    suggestion.status
                                                }
                                            </span>

                                            {suggestion
                                                .duplicateCheck
                                                ?.isDuplicate && (

                                                <span className="admin-duplicate-badge">

                                                    <FaExclamationTriangle />

                                                    Duplicate

                                                </span>
                                            )}

                                        </div>

                                        {/* PRODUCT IMAGE */}

                                        <div className="admin-product-image">

                                            {suggestion
                                                .images
                                                ?.length > 0 ? (

                                                <img
                                                    src={
                                                        suggestion
                                                            .images[0]
                                                    }
                                                    alt={
                                                        suggestion.name
                                                    }
                                                />

                                            ) : (

                                                <FaBoxOpen />

                                            )}

                                        </div>

                                        {/* CONTENT */}

                                        <div className="admin-suggestion-content">

                                            <h3>
                                                {
                                                    suggestion.name
                                                }
                                            </h3>

                                            <p className="admin-supplier">

                                                Supplier:{" "}

                                                {
                                                    suggestion.supplierName
                                                }

                                            </p>

                                            {/* RATING */}

                                            <div className="admin-rating-row">

                                                <FaStar />

                                                <strong>
                                                    {
                                                        suggestion.supplierRating
                                                    }
                                                </strong>

                                                <span>
                                                    (
                                                    {
                                                        suggestion.supplierReviewCount
                                                    }{" "}
                                                    reviews)
                                                </span>

                                                {suggestion.source === "alibaba_catalog" && (
                                                    <span className="admin-alibaba-tag">
                                                        Alibaba Wholesale
                                                    </span>
                                                )}

                                            </div>

                                            {suggestion.supplierUrl && (
                                                <div className="admin-supplier-link-row">
                                                    <a
                                                        href={suggestion.supplierUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="admin-supplier-external-link"
                                                    >
                                                        📦 View on Alibaba Wholesale ↗
                                                    </a>
                                                    {suggestion.clinicalSpecs?.minimumOrderQty && (
                                                        <span className="admin-moq-badge">
                                                            MOQ: {suggestion.clinicalSpecs.minimumOrderQty} units
                                                        </span>
                                                    )}
                                                </div>
                                            )}

                                            {/* CONDITION */}

                                            <div className="admin-condition-tag">

                                                <FaTags />

                                                {
                                                    suggestion.condition
                                                }

                                            </div>

                                            {suggestion.clinicalSpecs?.material && (
                                                <div className="admin-specs-row">
                                                    <small>
                                                        <strong>Material:</strong> {suggestion.clinicalSpecs.material}
                                                    </small>
                                                </div>
                                            )}

                                            {/* DESCRIPTION */}

                                            <p className="admin-product-description">
                                                {
                                                    suggestion.description
                                                }
                                            </p>

                                            {/* AI ANALYSIS */}

                                            <div className="admin-ai-analysis">

                                                <div className="admin-analysis-title">

                                                    <FaRobot />

                                                    AI Analysis

                                                </div>

                                                <p>
                                                    {
                                                        suggestion
                                                            .aiAnalysis
                                                            ?.summary
                                                    }
                                                </p>

                                                <div className="admin-analysis-grid">

                                                    <div>

                                                        <FaChild />

                                                        <strong>
                                                            Age
                                                        </strong>

                                                        <span>
                                                            {
                                                                suggestion
                                                                    .aiAnalysis
                                                                    ?.recommendedAge
                                                            }
                                                        </span>

                                                    </div>

                                                    <div>

                                                        <FaChartLine />

                                                        <strong>
                                                            AI Confidence
                                                        </strong>

                                                        <span>
                                                            {
                                                                suggestion
                                                                    .aiAnalysis
                                                                    ?.confidenceScore
                                                            }
                                                            %
                                                        </span>

                                                    </div>

                                                </div>

                                            </div>

                                            {/* PRICING */}

                                            <div className="admin-pricing-box">

                                                <div>

                                                    <span>
                                                        Supplier Cost
                                                    </span>

                                                    <strong>
                                                        ₹
                                                        {
                                                            suggestion.supplierPrice
                                                        }
                                                    </strong>

                                                </div>

                                                <div>

                                                    <span>
                                                        Suggested Price
                                                    </span>

                                                    <strong>
                                                        ₹
                                                        {
                                                            suggestion.suggestedSellingPrice
                                                        }
                                                    </strong>

                                                </div>

                                                <div>

                                                    <span>
                                                        Margin
                                                    </span>

                                                    <strong>
                                                        {
                                                            suggestion.suggestedProfitMargin
                                                        }
                                                        %
                                                    </strong>

                                                </div>

                                            </div>

                                            {/* BENEFITS */}

                                            {suggestion
                                                .benefits
                                                ?.length > 0 && (

                                                <div className="admin-benefits-box">

                                                    <h4>
                                                        Potential Benefits
                                                    </h4>

                                                    <ul>

                                                        {suggestion.benefits
                                                            .slice(
                                                                0,
                                                                4
                                                            )
                                                            .map(
                                                                (
                                                                    benefit,
                                                                    index
                                                                ) => (

                                                                    <li
                                                                        key={
                                                                            index
                                                                        }
                                                                    >
                                                                        {
                                                                            benefit
                                                                        }
                                                                    </li>

                                                                )
                                                            )}

                                                    </ul>

                                                </div>
                                            )}

                                            {/* DUPLICATE WARNING */}

                                            {suggestion
                                                .duplicateCheck
                                                ?.isDuplicate && (

                                                <div className="admin-duplicate-warning">

                                                    <FaExclamationTriangle />

                                                    <div>

                                                        <strong>
                                                            Possible Duplicate
                                                        </strong>

                                                        <p>
                                                            {
                                                                suggestion
                                                                    .duplicateCheck
                                                                    .reason
                                                            }
                                                        </p>

                                                    </div>

                                                </div>
                                            )}

                                            {/* EDIT */}

                                            {editingId ===
                                            suggestion._id ? (

                                                <div className="admin-edit-panel">

                                                    <h4>
                                                        Edit Product
                                                    </h4>

                                                    <input
                                                        value={
                                                            editForm.name
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm(
                                                                {
                                                                    ...editForm,
                                                                    name: e
                                                                        .target
                                                                        .value,
                                                                }
                                                            )
                                                        }
                                                        placeholder="Product name"
                                                    />

                                                    <textarea
                                                        value={
                                                            editForm.description
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm(
                                                                {
                                                                    ...editForm,
                                                                    description:
                                                                        e
                                                                            .target
                                                                            .value,
                                                                }
                                                            )
                                                        }
                                                        placeholder="Description"
                                                    />

                                                    <select
                                                        value={
                                                            editForm.category
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm(
                                                                {
                                                                    ...editForm,
                                                                    category:
                                                                        e
                                                                            .target
                                                                            .value,
                                                                }
                                                            )
                                                        }
                                                    >

                                                        {categories.map(
                                                            (
                                                                category
                                                            ) => (

                                                                <option
                                                                    key={
                                                                        category._id
                                                                    }
                                                                    value={
                                                                        category._id
                                                                    }
                                                                >
                                                                    {
                                                                        category.name
                                                                    }
                                                                </option>

                                                            )
                                                        )}

                                                    </select>

                                                    <input
                                                        type="number"
                                                        value={
                                                            editForm.price
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm(
                                                                {
                                                                    ...editForm,
                                                                    price: e
                                                                        .target
                                                                        .value,
                                                                }
                                                            )
                                                        }
                                                        placeholder="Selling price"
                                                    />

                                                    <textarea
                                                        value={
                                                            editForm.adminNotes
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm(
                                                                {
                                                                    ...editForm,
                                                                    adminNotes:
                                                                        e
                                                                            .target
                                                                            .value,
                                                                }
                                                            )
                                                        }
                                                        placeholder="Admin notes"
                                                    />

                                                    <div className="admin-edit-actions">

                                                        <button
                                                            className="admin-save-btn"
                                                            onClick={() =>
                                                                saveEdit(
                                                                    suggestion
                                                                )
                                                            }
                                                        >
                                                            <FaCheck />

                                                            Save
                                                        </button>

                                                        <button
                                                            className="admin-cancel-btn"
                                                            onClick={
                                                                cancelEdit
                                                            }
                                                        >
                                                            Cancel
                                                        </button>

                                                    </div>

                                                </div>

                                            ) : (

                                                <div className="admin-suggestion-actions">

                                                    {suggestion.status ===
                                                        "pending" && (
                                                        <>

                                                            <button
                                                                className="admin-edit-btn"
                                                                onClick={() =>
                                                                    startEdit(
                                                                        suggestion
                                                                    )
                                                                }
                                                            >
                                                                <FaEdit />

                                                                Edit
                                                            </button>

                                                            <button
                                                                className="admin-approve-btn"
                                                                onClick={() =>
                                                                    handleApprove(
                                                                        suggestion
                                                                    )
                                                                }
                                                            >
                                                                <FaCheck />

                                                                Approve
                                                            </button>

                                                            <button
                                                                className="admin-reject-btn"
                                                                onClick={() =>
                                                                    handleReject(
                                                                        suggestion
                                                                    )
                                                                }
                                                            >
                                                                <FaTimes />

                                                                Reject
                                                            </button>

                                                        </>
                                                    )}

                                                    <button
                                                        className="admin-delete-btn"
                                                        onClick={() =>
                                                            handleDelete(
                                                                suggestion
                                                            )
                                                        }
                                                    >
                                                        <FaTrash />
                                                    </button>

                                                </div>

                                            )}

                                        </div>

                                    </article>

                                )
                            )}

                        </div>

                    )}

                </section>

                {/* =================================================
                    DISCLAIMER
                ================================================= */}

                <section className="admin-ai-disclaimer">

                    <FaRobot />

                    <div>

                        <strong>
                            AI Decision Support
                        </strong>

                        <p>
                            AI suggestions are intended
                            to support administrative review.
                            Every product must be reviewed
                            and approved by an administrator
                            before publication. Product
                            information should not be interpreted
                            as medical diagnosis or medical advice.
                        </p>

                    </div>

                </section>

                {/* =================================================
                    AI AUDIT REPORT MODAL
                ================================================= */}

                {showAuditModal && auditReport && (
                    <div className="admin-audit-modal-overlay">
                        <div className="admin-audit-modal">
                            <div className="admin-audit-modal-header">
                                <div>
                                    <h3>🤖 AI Automated Platform & Wholesale Audit</h3>
                                    <small>{new Date(auditReport.timestamp).toLocaleString()}</small>
                                </div>
                                <button
                                    className="admin-modal-close"
                                    onClick={() => setShowAuditModal(false)}
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="admin-audit-modal-body">
                                <div className="admin-audit-metrics">
                                    <div className="metric-box">
                                        <span>Total Stock Checked</span>
                                        <strong>{auditReport.inventoryAudit?.totalStockChecked || 0}</strong>
                                    </div>
                                    <div className="metric-box warning">
                                        <span>Low Stock Alerts</span>
                                        <strong>{auditReport.inventoryAudit?.lowStockAlerts?.length || 0}</strong>
                                    </div>
                                    <div className="metric-box">
                                        <span>Wholesale Suppliers Audited</span>
                                        <strong>{auditReport.wholesaleSupplyAudit?.suppliersEvaluated || 0}</strong>
                                    </div>
                                    <div className="metric-box success">
                                        <span>Avg Profit Margin</span>
                                        <strong>{auditReport.wholesaleSupplyAudit?.recommendedAverageMargin || 35}%</strong>
                                    </div>
                                </div>

                                <div className="admin-audit-details">
                                    <h4>Wholesale Market Recommendations</h4>
                                    <p>{auditReport.wholesaleSupplyAudit?.restockPriorityNotes}</p>
                                    <p><strong>Currency & Shipping:</strong> {auditReport.wholesaleSupplyAudit?.pricingTrends}</p>

                                    <h4>Platform Health & Compliance</h4>
                                    <ul>
                                        {auditReport.verificationAndQualityAudit?.complianceChecklist?.map((item, idx) => (
                                            <li key={idx}>✓ {item}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            <div className="admin-audit-modal-footer">
                                <button
                                    className="admin-modal-confirm-btn"
                                    onClick={() => setShowAuditModal(false)}
                                >
                                    Dismiss Audit
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </main>

        </div>
    );
}

export default AIProductApproval;