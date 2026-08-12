import React, {
    useEffect,
    useState,
} from "react";

import {
    FaArrowLeft,
    FaSave,
    FaUserEdit,
    FaUserCheck,
    FaUserTimes,
    FaEnvelope,
    FaPhone,
    FaLanguage,
    FaSpinner,
    FaTimes,
} from "react-icons/fa";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import "./AdminParentEdit.css";

const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

// ======================================================
// TOKEN HELPER
// ======================================================

const getToken = () => {
    return (
        localStorage.getItem("ccb_token") ||
        localStorage.getItem("token") ||
        ""
    );
};

// ======================================================
// INITIAL FORM
// ======================================================

const initialForm = {
    name: "",
    email: "",
    phone: "",
    language: "en",
    isActive: true,
};

// ======================================================
// COMPONENT
// ======================================================

const AdminParentEdit = () => {
    const {
        id: parentId,
    } = useParams();

    const navigate = useNavigate();

    // --------------------------------------------------
    // STATES
    // --------------------------------------------------

    const [
        form,
        setForm,
    ] = useState(initialForm);

    const [
        parent,
        setParent,
    ] = useState(null);

    const [
        loading,
        setLoading,
    ] = useState(true);

    const [
        saving,
        setSaving,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState("");

    const [
        success,
        setSuccess,
    ] = useState("");

    const [
        fieldErrors,
        setFieldErrors,
    ] = useState({});

    // ==================================================
    // FETCH PARENT
    // ==================================================

    useEffect(() => {
        fetchParent();
    }, [parentId]);

    const fetchParent = async () => {
        try {
            setLoading(true);
            setError("");

            const token = getToken();

            if (!token) {
                throw new Error(
                    "Authentication token not found. Please login again."
                );
            }

            const response = await fetch(
                `${API_BASE_URL}/admin/parents/${parentId}`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Unable to load parent details."
                );
            }

            const parentData =
                data.parent ||
                data.data ||
                data;

            setParent(parentData);

            setForm({
                name: parentData.name || "",
                email: parentData.email || "",
                phone:
                    parentData.phone ||
                    parentData.mobile ||
                    "",
                language:
                    parentData.language ||
                    "en",
                isActive:
                    parentData.isActive !== false &&
                    parentData.status !== "suspended",
            });
        } catch (err) {
            console.error(
                "FETCH PARENT ERROR:",
                err
            );

            setError(
                err.message ||
                "Something went wrong while loading parent."
            );
        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // HANDLE INPUT
    // ==================================================

    const handleChange = (event) => {
        const {
            name,
            value,
        } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setFieldErrors((previous) => ({
            ...previous,
            [name]: "",
        }));

        setError("");
        setSuccess("");
    };

    // ==================================================
    // HANDLE STATUS
    // ==================================================

    const handleStatusChange = (event) => {
        const value =
            event.target.value === "active";

        setForm((previous) => ({
            ...previous,
            isActive: value,
        }));

        setError("");
        setSuccess("");
    };

    // ==================================================
    // VALIDATION
    // ==================================================

    const validateForm = () => {
        const errors = {};

        const trimmedName =
            form.name.trim();

        const trimmedEmail =
            form.email.trim();

        const trimmedPhone =
            form.phone.trim();

        if (!trimmedName) {
            errors.name =
                "Parent name is required.";
        } else if (
            trimmedName.length < 2
        ) {
            errors.name =
                "Name must contain at least 2 characters.";
        }

        if (!trimmedEmail) {
            errors.email =
                "Email address is required.";
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                trimmedEmail
            )
        ) {
            errors.email =
                "Please enter a valid email address.";
        }

        if (
            trimmedPhone &&
            !/^[0-9+\-\s()]{7,20}$/.test(
                trimmedPhone
            )
        ) {
            errors.phone =
                "Please enter a valid phone number.";
        }

        if (
            !["en", "hi", "gu"].includes(
                form.language
            )
        ) {
            errors.language =
                "Please select a valid language.";
        }

        setFieldErrors(errors);

        return (
            Object.keys(errors).length === 0
        );
    };

    // ==================================================
    // SUBMIT
    // ==================================================

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!validateForm()) {
            return;
        }

        try {
            setSaving(true);

            const token = getToken();

            if (!token) {
                throw new Error(
                    "Authentication token not found. Please login again."
                );
            }

            const payload = {
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                language: form.language,
                isActive: form.isActive,
            };

            const response = await fetch(
                `${API_BASE_URL}/admin/parents/${parentId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type":
                            "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(
                        payload
                    ),
                }
            );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Unable to update parent."
                );
            }

            setSuccess(
                "Parent profile updated successfully."
            );

            // Small delay so the success
            // message is visible.
            setTimeout(() => {
                navigate(
                    `/admin/parents/${parentId}`
                );
            }, 700);
        } catch (err) {
            console.error(
                "UPDATE PARENT ERROR:",
                err
            );

            setError(
                err.message ||
                "Something went wrong while updating parent."
            );
        } finally {
            setSaving(false);
        }
    };

    // ==================================================
    // CANCEL
    // ==================================================

    const handleCancel = () => {
        navigate(
            `/admin/parents/${parentId}`
        );
    };

    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {
        return (
            <div className="admin-parent-edit">
                <div className="admin-parent-edit__loading">
                    <FaSpinner className="spin" />

                    <p>
                        Loading parent details...
                    </p>
                </div>
            </div>
        );
    }

    // ==================================================
    // ERROR WITHOUT PARENT
    // ==================================================

    if (!parent) {
        return (
            <div className="admin-parent-edit">
                <div className="admin-parent-edit__error-page">
                    <div className="error-icon">
                        <FaTimes />
                    </div>

                    <h2>
                        Parent Not Found
                    </h2>

                    <p>
                        {error ||
                            "The requested parent could not be found."}
                    </p>

                    <button
                        type="button"
                        className="parent-edit-btn parent-edit-btn--primary"
                        onClick={() =>
                            navigate(
                                "/admin/parents"
                            )
                        }
                    >
                        <FaArrowLeft />
                        Back to Parents
                    </button>
                </div>
            </div>
        );
    }

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div className="admin-parent-edit">

            {/* =========================================
                PAGE HEADER
            ========================================= */}

            <div className="admin-parent-edit__topbar">

                <div className="admin-parent-edit__heading">

                    <button
                        type="button"
                        className="parent-edit-back"
                        onClick={handleCancel}
                    >
                        <FaArrowLeft />
                        <span>
                            Back to Parent
                        </span>
                    </button>

                    <div className="admin-parent-edit__title-row">

                        <div className="admin-parent-edit__title-icon">
                            <FaUserEdit />
                        </div>

                        <div>
                            <h1>
                                Edit Parent
                            </h1>

                            <p>
                                Update parent account
                                information and status.
                            </p>
                        </div>

                    </div>

                </div>

                <div className="admin-parent-edit__header-status">

                    <span
                        className={
                            form.isActive
                                ? "parent-status parent-status--active"
                                : "parent-status parent-status--suspended"
                        }
                    >
                        {form.isActive ? (
                            <>
                                <FaUserCheck />
                                Active
                            </>
                        ) : (
                            <>
                                <FaUserTimes />
                                Suspended
                            </>
                        )}
                    </span>

                </div>

            </div>

            {/* =========================================
                ALERTS
            ========================================= */}

            {error && (
                <div className="parent-edit-alert parent-edit-alert--error">
                    <FaTimes />

                    <span>
                        {error}
                    </span>
                </div>
            )}

            {success && (
                <div className="parent-edit-alert parent-edit-alert--success">
                    <FaUserCheck />

                    <span>
                        {success}
                    </span>
                </div>
            )}

            {/* =========================================
                FORM
            ========================================= */}

            <form
                className="parent-edit-form"
                onSubmit={handleSubmit}
            >

                {/* =====================================
                    PROFILE HEADER
                ===================================== */}

                <div className="parent-edit-profile">

                    <div className="parent-edit-avatar">
                        {parent.name
                            ?.charAt(0)
                            ?.toUpperCase() || "P"}
                    </div>

                    <div className="parent-edit-profile-info">

                        <h2>
                            {parent.name ||
                                "Parent"}
                        </h2>

                        <p>
                            {parent.email ||
                                "No email available"}
                        </p>

                        <span>
                            Parent Account
                        </span>

                    </div>

                </div>

                {/* =====================================
                    BASIC INFORMATION
                ===================================== */}

                <section className="parent-edit-card">

                    <div className="parent-edit-card__header">

                        <div className="parent-edit-card__icon">
                            <FaUserEdit />
                        </div>

                        <div>
                            <h2>
                                Basic Information
                            </h2>

                            <p>
                                Update the parent's
                                personal information.
                            </p>
                        </div>

                    </div>

                    <div className="parent-edit-grid">

                        {/* NAME */}

                        <div className="parent-edit-field">

                            <label htmlFor="name">
                                Parent Name
                                <span>*</span>
                            </label>

                            <div
                                className={`parent-edit-input ${
                                    fieldErrors.name
                                        ? "parent-edit-input--error"
                                        : ""
                                }`}
                            >
                                <FaUserEdit />

                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    value={form.name}
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Enter parent name"
                                    autoComplete="name"
                                />
                            </div>

                            {fieldErrors.name && (
                                <small className="field-error">
                                    {
                                        fieldErrors.name
                                    }
                                </small>
                            )}

                        </div>

                        {/* EMAIL */}

                        <div className="parent-edit-field">

                            <label htmlFor="email">
                                Email Address
                                <span>*</span>
                            </label>

                            <div
                                className={`parent-edit-input ${
                                    fieldErrors.email
                                        ? "parent-edit-input--error"
                                        : ""
                                }`}
                            >
                                <FaEnvelope />

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={
                                        form.email
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Enter email address"
                                    autoComplete="email"
                                />
                            </div>

                            {fieldErrors.email && (
                                <small className="field-error">
                                    {
                                        fieldErrors.email
                                    }
                                </small>
                            )}

                        </div>

                        {/* PHONE */}

                        <div className="parent-edit-field">

                            <label htmlFor="phone">
                                Phone Number
                            </label>

                            <div
                                className={`parent-edit-input ${
                                    fieldErrors.phone
                                        ? "parent-edit-input--error"
                                        : ""
                                }`}
                            >
                                <FaPhone />

                                <input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    value={
                                        form.phone
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Enter phone number"
                                    autoComplete="tel"
                                />
                            </div>

                            {fieldErrors.phone && (
                                <small className="field-error">
                                    {
                                        fieldErrors.phone
                                    }
                                </small>
                            )}

                        </div>

                        {/* LANGUAGE */}

                        <div className="parent-edit-field">

                            <label htmlFor="language">
                                Preferred Language
                                <span>*</span>
                            </label>

                            <div
                                className={`parent-edit-input ${
                                    fieldErrors.language
                                        ? "parent-edit-input--error"
                                        : ""
                                }`}
                            >
                                <FaLanguage />

                                <select
                                    id="language"
                                    name="language"
                                    value={
                                        form.language
                                    }
                                    onChange={
                                        handleChange
                                    }
                                >
                                    <option value="en">
                                        English
                                    </option>

                                    <option value="hi">
                                        Hindi
                                    </option>

                                    <option value="gu">
                                        Gujarati
                                    </option>
                                </select>
                            </div>

                            {fieldErrors.language && (
                                <small className="field-error">
                                    {
                                        fieldErrors.language
                                    }
                                </small>
                            )}

                        </div>

                    </div>

                </section>

                {/* =====================================
                    ACCOUNT STATUS
                ===================================== */}

                <section className="parent-edit-card">

                    <div className="parent-edit-card__header">

                        <div className="parent-edit-card__icon">
                            {form.isActive ? (
                                <FaUserCheck />
                            ) : (
                                <FaUserTimes />
                            )}
                        </div>

                        <div>
                            <h2>
                                Account Status
                            </h2>

                            <p>
                                Control whether this
                                parent can access the
                                platform.
                            </p>
                        </div>

                    </div>

                    <div className="parent-status-options">

                        <label
                            className={`parent-status-option ${
                                form.isActive
                                    ? "parent-status-option--selected"
                                    : ""
                            }`}
                        >

                            <input
                                type="radio"
                                name="accountStatus"
                                value="active"
                                checked={
                                    form.isActive
                                }
                                onChange={
                                    handleStatusChange
                                }
                            />

                            <div className="status-option-icon status-option-icon--active">
                                <FaUserCheck />
                            </div>

                            <div className="status-option-content">
                                <strong>
                                    Active
                                </strong>

                                <span>
                                    Parent can log in
                                    and use the
                                    platform normally.
                                </span>
                            </div>

                        </label>

                        <label
                            className={`parent-status-option ${
                                !form.isActive
                                    ? "parent-status-option--selected"
                                    : ""
                            }`}
                        >

                            <input
                                type="radio"
                                name="accountStatus"
                                value="suspended"
                                checked={
                                    !form.isActive
                                }
                                onChange={
                                    handleStatusChange
                                }
                            />

                            <div className="status-option-icon status-option-icon--suspended">
                                <FaUserTimes />
                            </div>

                            <div className="status-option-content">
                                <strong>
                                    Suspended
                                </strong>

                                <span>
                                    Parent access is
                                    disabled until
                                    activated again.
                                </span>
                            </div>

                        </label>

                    </div>

                </section>

                {/* =====================================
                    READ-ONLY INFORMATION
                ===================================== */}

                <section className="parent-edit-card">

                    <div className="parent-edit-card__header">

                        <div className="parent-edit-card__icon">
                            <FaUserCheck />
                        </div>

                        <div>
                            <h2>
                                Account Information
                            </h2>

                            <p>
                                System-managed parent
                                information.
                            </p>
                        </div>

                    </div>

                    <div className="parent-readonly-grid">

                        <div className="parent-readonly-item">
                            <span>
                                Parent ID
                            </span>

                            <strong>
                                {parent._id ||
                                    parent.id ||
                                    parentId}
                            </strong>
                        </div>

                        <div className="parent-readonly-item">
                            <span>
                                Registered Date
                            </span>

                            <strong>
                                {parent.createdAt
                                    ? new Date(
                                          parent.createdAt
                                      ).toLocaleDateString(
                                          "en-IN",
                                          {
                                              day: "2-digit",
                                              month: "short",
                                              year: "numeric",
                                          }
                                      )
                                    : "Not available"}
                            </strong>
                        </div>

                        <div className="parent-readonly-item">
                            <span>
                                Role
                            </span>

                            <strong>
                                Parent
                            </strong>
                        </div>

                        <div className="parent-readonly-item">
                            <span>
                                Last Login
                            </span>

                            <strong>
                                {parent.lastLogin
                                    ? new Date(
                                          parent.lastLogin
                                      ).toLocaleString(
                                          "en-IN"
                                      )
                                    : "No login recorded"}
                            </strong>
                        </div>

                    </div>

                </section>

                {/* =====================================
                    ACTIONS
                ===================================== */}

                <div className="parent-edit-actions">

                    <button
                        type="button"
                        className="parent-edit-btn parent-edit-btn--cancel"
                        onClick={handleCancel}
                        disabled={saving}
                    >
                        <FaTimes />
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="parent-edit-btn parent-edit-btn--save"
                        disabled={saving}
                    >
                        {saving ? (
                            <>
                                <FaSpinner className="spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <FaSave />
                                Save Changes
                            </>
                        )}
                    </button>

                </div>

            </form>

        </div>
    );
};

export default AdminParentEdit;