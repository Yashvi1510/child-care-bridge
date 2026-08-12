import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import axios from "axios";

import {
    FaSearch,
    FaUsers,
    FaUser,
    FaUserShield,
    FaUserMd,
    FaUserNurse,
    FaUserCheck,
    FaUserTimes,
    FaEye,
    FaEdit,
    FaTrash,
    FaKey,
    FaCalendarCheck,
    FaShoppingCart,
    FaChild,
    FaChartBar,
    FaHeart,
    FaTimes,
    FaSave,
    FaBan,
    FaCheckCircle,
    FaSyncAlt,
    FaExclamationTriangle,
    FaClock,
    FaEnvelope,
    FaPhone,
    FaShieldAlt,
    FaHistory,
    FaFileAlt,
    FaArrowLeft,
} from "react-icons/fa";

import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";

import "./AdminUserManagement.css";


// ======================================================
// API
// ======================================================

const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";


// ======================================================
// AUTH HEADER
// ======================================================

const getAuthConfig = () => {
    const token =
        localStorage.getItem("ccb_token") ||
        localStorage.getItem("token");

    return {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    };
};


// ======================================================
// MAIN COMPONENT
// ======================================================

function AdminUserManagement() {

    // ==================================================
    // USERS
    // ==================================================

    const [users, setUsers] = useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [refreshing, setRefreshing] =
        useState(false);


    // ==================================================
    // SEARCH / FILTER
    // ==================================================

    const [search, setSearch] =
        useState("");

    const [roleFilter, setRoleFilter] =
        useState("all");

    const [statusFilter, setStatusFilter] =
        useState("all");


    // ==================================================
    // SELECTED USER
    // ==================================================

    const [selectedUser, setSelectedUser] =
        useState(null);


    // ==================================================
    // MODALS
    // ==================================================

    const [showViewModal, setShowViewModal] =
        useState(false);

    const [showEditModal, setShowEditModal] =
        useState(false);

    const [showPasswordModal, setShowPasswordModal] =
        useState(false);

    const [showDeleteModal, setShowDeleteModal] =
        useState(false);


    // ==================================================
    // USER DETAILS
    // ==================================================

    const [userActivity, setUserActivity] =
        useState(null);

    const [userAppointments, setUserAppointments] =
        useState([]);

    const [userOrders, setUserOrders] =
        useState([]);

    const [userChildren, setUserChildren] =
        useState([]);

    const [userReports, setUserReports] =
        useState(null);

    const [userDonations, setUserDonations] =
        useState([]);


    const [detailsLoading, setDetailsLoading] =
        useState(false);


    // ==================================================
    // EDIT FORM
    // ==================================================

    const [editForm, setEditForm] =
        useState({
            name: "",
            email: "",
            phone: "",
            role: "parent",
            language: "en",
            specialization: "",
            verificationStatus: "verified",
            isActive: true,
        });


    // ==================================================
    // PASSWORD FORM
    // ==================================================

    const [newPassword, setNewPassword] =
        useState("");

    const [confirmPassword, setConfirmPassword] =
        useState("");


    // ==================================================
    // ACTION LOADING
    // ==================================================

    const [actionLoading, setActionLoading] =
        useState(false);

    const [actionMessage, setActionMessage] =
        useState("");

    const [actionError, setActionError] =
        useState("");


    // ==================================================
    // CURRENT ADMIN
    // ==================================================

    const currentAdmin = useMemo(() => {

        try {

            const storedUser =
                localStorage.getItem("ccb_user") ||
                localStorage.getItem("user");

            if (!storedUser) {
                return null;
            }

            return JSON.parse(storedUser);

        } catch (error) {

            console.error(
                "CURRENT ADMIN PARSE ERROR:",
                error
            );

            return null;
        }

    }, []);


    // ==================================================
    // FETCH USERS
    // ==================================================

    const fetchUsers = useCallback(
        async (showRefresh = false) => {

            try {

                if (showRefresh) {
                    setRefreshing(true);
                } else {
                    setLoading(true);
                }

                setError("");

                const params = new URLSearchParams();

                if (search.trim()) {
                    params.append(
                        "search",
                        search.trim()
                    );
                }

                if (roleFilter !== "all") {
                    params.append(
                        "role",
                        roleFilter
                    );
                }

                if (statusFilter !== "all") {
                    params.append(
                        "status",
                        statusFilter
                    );
                }

                const queryString =
                    params.toString();

                const url =
                    `${API_BASE_URL}/admin/users` +
                    (
                        queryString
                            ? `?${queryString}`
                            : ""
                    );

                const response =
                    await axios.get(
                        url,
                        getAuthConfig()
                    );

                if (
                    response.data &&
                    response.data.success
                ) {

                    setUsers(
                        response.data.users || []
                    );

                } else {

                    setUsers([]);

                    setError(
                        response.data?.message ||
                        "Unable to load users"
                    );
                }

            } catch (err) {

                console.error(
                    "FETCH USERS ERROR:",
                    err
                );

                setUsers([]);

                setError(
                    err.response?.data?.message ||
                    "Unable to load users. Please check the server."
                );

            } finally {

                setLoading(false);
                setRefreshing(false);
            }

        },
        [
            search,
            roleFilter,
            statusFilter,
        ]
    );


    // ==================================================
    // INITIAL / FILTER FETCH
    // ==================================================

    useEffect(() => {

        const timer =
            setTimeout(() => {
                fetchUsers();
            }, 300);

        return () => clearTimeout(timer);

    }, [fetchUsers]);


    // ==================================================
    // OPEN VIEW MODAL
    // ==================================================

    const openViewModal = async (user) => {

        setSelectedUser(user);

        setShowViewModal(true);

        setDetailsLoading(true);

        setActionMessage("");
        setActionError("");

        try {

            const config =
                getAuthConfig();

            const [
                activityResponse,
                appointmentsResponse,
                ordersResponse,
                childrenResponse,
                reportsResponse,
                donationsResponse,
            ] = await Promise.all([
                axios.get(
                    `${API_BASE_URL}/admin/users/${user._id}/activity`,
                    config
                ),

                axios.get(
                    `${API_BASE_URL}/admin/users/${user._id}/appointments`,
                    config
                ),

                axios.get(
                    `${API_BASE_URL}/admin/users/${user._id}/orders`,
                    config
                ),

                axios.get(
                    `${API_BASE_URL}/admin/users/${user._id}/children`,
                    config
                ),

                axios.get(
                    `${API_BASE_URL}/admin/users/${user._id}/reports`,
                    config
                ),

                axios.get(
                    `${API_BASE_URL}/admin/users/${user._id}/donations`,
                    config
                ),
            ]);


            setUserActivity(
                activityResponse.data?.success
                    ? activityResponse.data
                    : null
            );

            setUserAppointments(
                appointmentsResponse.data?.appointments ||
                []
            );

            setUserOrders(
                ordersResponse.data?.orders ||
                []
            );

            setUserChildren(
                childrenResponse.data?.children ||
                []
            );

            setUserReports(
                reportsResponse.data?.success
                    ? reportsResponse.data
                    : null
            );

            setUserDonations(
                donationsResponse.data?.donations ||
                []
            );

        } catch (err) {

            console.error(
                "LOAD USER DETAILS ERROR:",
                err
            );

            setActionError(
                "Some user details could not be loaded."
            );

        } finally {

            setDetailsLoading(false);
        }
    };


    // ==================================================
    // CLOSE VIEW MODAL
    // ==================================================

    const closeViewModal = () => {

        setShowViewModal(false);

        setSelectedUser(null);

        setUserActivity(null);
        setUserAppointments([]);
        setUserOrders([]);
        setUserChildren([]);
        setUserReports(null);
        setUserDonations([]);

        setActionError("");
        setActionMessage("");
    };


    // ==================================================
    // OPEN EDIT MODAL
    // ==================================================

    const openEditModal = (user) => {

        setSelectedUser(user);

        setEditForm({
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
            role: user.role || "parent",
            language: user.language || "en",
            specialization:
                user.specialization || "",
            verificationStatus:
                user.verificationStatus ||
                "verified",
            isActive:
                user.isActive !== false,
        });

        setActionMessage("");
        setActionError("");

        setShowEditModal(true);
    };


    // ==================================================
    // EDIT INPUT
    // ==================================================

    const handleEditChange = (event) => {

        const {
            name,
            value,
        } = event.target;

        setEditForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };


    // ==================================================
    // SAVE USER
    // ==================================================

    const handleSaveUser = async (event) => {

        event.preventDefault();

        if (!selectedUser) {
            return;
        }

        setActionLoading(true);

        setActionMessage("");
        setActionError("");

        try {

            const response =
                await axios.put(
                    `${API_BASE_URL}/admin/users/${selectedUser._id}`,
                    editForm,
                    getAuthConfig()
                );

            if (
                response.data &&
                response.data.success
            ) {

                const updatedUser =
                    response.data.user;

                setUsers((previousUsers) =>
                    previousUsers.map((user) =>
                        user._id === updatedUser._id
                            ? updatedUser
                            : user
                    )
                );

                setSelectedUser(updatedUser);

                setActionMessage(
                    "User updated successfully."
                );

                setShowEditModal(false);

            } else {

                setActionError(
                    response.data?.message ||
                    "Unable to update user."
                );
            }

        } catch (err) {

            console.error(
                "UPDATE USER ERROR:",
                err
            );

            setActionError(
                err.response?.data?.message ||
                "Unable to update user."
            );

        } finally {

            setActionLoading(false);
        }
    };


    // ==================================================
    // ACTIVATE / BLOCK USER
    // ==================================================

    const handleStatusChange = async (
        user,
        newStatus
    ) => {

        if (!user) {
            return;
        }

        const isCurrentAdmin =
            currentAdmin?._id &&
            String(currentAdmin._id) ===
            String(user._id);

        if (
            isCurrentAdmin &&
            newStatus === false
        ) {

            setActionError(
                "You cannot block your own admin account."
            );

            return;
        }

        const confirmed =
            window.confirm(
                newStatus
                    ? `Activate ${user.name}?`
                    : `Block ${user.name}?`
            );

        if (!confirmed) {
            return;
        }

        setActionLoading(true);

        setActionMessage("");
        setActionError("");

        try {

            const response =
                await axios.patch(
                    `${API_BASE_URL}/admin/users/${user._id}/status`,
                    {
                        isActive: newStatus,
                    },
                    getAuthConfig()
                );

            if (
                response.data &&
                response.data.success
            ) {

                setUsers((previousUsers) =>
                    previousUsers.map(
                        (item) =>
                            item._id === user._id
                                ? {
                                    ...item,
                                    isActive:
                                        newStatus,
                                }
                                : item
                    )
                );

                if (
                    selectedUser &&
                    selectedUser._id === user._id
                ) {
                    setSelectedUser(
                        (previous) => ({
                            ...previous,
                            isActive:
                                newStatus,
                        })
                    );
                }

                setActionMessage(
                    newStatus
                        ? "User activated successfully."
                        : "User blocked successfully."
                );

            } else {

                setActionError(
                    response.data?.message ||
                    "Unable to change user status."
                );
            }

        } catch (err) {

            console.error(
                "STATUS CHANGE ERROR:",
                err
            );

            setActionError(
                err.response?.data?.message ||
                "Unable to change user status."
            );

        } finally {

            setActionLoading(false);
        }
    };


    // ==================================================
    // OPEN PASSWORD MODAL
    // ==================================================

    const openPasswordModal = (user) => {

        setSelectedUser(user);

        setNewPassword("");
        setConfirmPassword("");

        setActionMessage("");
        setActionError("");

        setShowPasswordModal(true);
    };


    // ==================================================
    // RESET PASSWORD
    // ==================================================

    const handleResetPassword = async (event) => {

        event.preventDefault();

        if (!selectedUser) {
            return;
        }

        if (!newPassword) {

            setActionError(
                "Please enter a new password."
            );

            return;
        }

        if (newPassword.length < 8) {

            setActionError(
                "Password must contain at least 8 characters."
            );

            return;
        }

        if (newPassword !== confirmPassword) {

            setActionError(
                "Passwords do not match."
            );

            return;
        }

        setActionLoading(true);

        setActionMessage("");
        setActionError("");

        try {

            const response =
                await axios.patch(
                    `${API_BASE_URL}/admin/users/${selectedUser._id}/reset-password`,
                    {
                        newPassword,
                    },
                    getAuthConfig()
                );

            if (
                response.data &&
                response.data.success
            ) {

                setActionMessage(
                    "Password reset successfully."
                );

                setNewPassword("");
                setConfirmPassword("");

                setShowPasswordModal(false);

            } else {

                setActionError(
                    response.data?.message ||
                    "Unable to reset password."
                );
            }

        } catch (err) {

            console.error(
                "RESET PASSWORD ERROR:",
                err
            );

            setActionError(
                err.response?.data?.message ||
                "Unable to reset password."
            );

        } finally {

            setActionLoading(false);
        }
    };


    // ==================================================
    // OPEN DELETE MODAL
    // ==================================================

    const openDeleteModal = (user) => {

        if (!user) {
            return;
        }

        const isCurrentAdmin =
            currentAdmin?._id &&
            String(currentAdmin._id) ===
            String(user._id);

        if (isCurrentAdmin) {

            setActionError(
                "You cannot delete your own admin account."
            );

            return;
        }

        setSelectedUser(user);

        setActionMessage("");
        setActionError("");

        setShowDeleteModal(true);
    };


    // ==================================================
    // DELETE USER
    // ==================================================

    const handleDeleteUser = async () => {

        if (!selectedUser) {
            return;
        }

        setActionLoading(true);

        setActionMessage("");
        setActionError("");

        try {

            const response =
                await axios.delete(
                    `${API_BASE_URL}/admin/users/${selectedUser._id}`,
                    getAuthConfig()
                );

            if (
                response.data &&
                response.data.success
            ) {

                setUsers((previousUsers) =>
                    previousUsers.filter(
                        (user) =>
                            user._id !==
                            selectedUser._id
                    )
                );

                setActionMessage(
                    "User deleted successfully."
                );

                setShowDeleteModal(false);

                setSelectedUser(null);

            } else {

                setActionError(
                    response.data?.message ||
                    "Unable to delete user."
                );
            }

        } catch (err) {

            console.error(
                "DELETE USER ERROR:",
                err
            );

            setActionError(
                err.response?.data?.message ||
                "Unable to delete user."
            );

        } finally {

            setActionLoading(false);
        }
    };


    // ==================================================
    // FORMAT DATE
    // ==================================================

    const formatDate = (date) => {

        if (!date) {
            return "Never";
        }

        const parsedDate =
            new Date(date);

        if (
            Number.isNaN(
                parsedDate.getTime()
            )
        ) {
            return "N/A";
        }

        return parsedDate.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );
    };


    // ==================================================
    // FORMAT DATE TIME
    // ==================================================

    const formatDateTime = (date) => {

        if (!date) {
            return "Never";
        }

        const parsedDate =
            new Date(date);

        if (
            Number.isNaN(
                parsedDate.getTime()
            )
        ) {
            return "N/A";
        }

        return parsedDate.toLocaleString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            }
        );
    };


    // ==================================================
    // ROLE LABEL
    // ==================================================

    const getRoleLabel = (role) => {

        const labels = {
            parent: "Parent",
            therapist: "Therapist",
            doctor: "Doctor",
            admin: "Admin",
        };

        return (
            labels[role] ||
            role ||
            "Unknown"
        );
    };


    // ==================================================
    // ROLE ICON
    // ==================================================

    const getRoleIcon = (role) => {

        switch (role) {

            case "admin":
                return <FaUserShield />;

            case "doctor":
                return <FaUserMd />;

            case "therapist":
                return <FaUserNurse />;

            case "parent":
                return <FaUsers />;

            default:
                return <FaUser />;
        }
    };


    // ==================================================
    // ROLE CLASS
    // ==================================================

    const getRoleClass = (role) => {

        return `role-${role || "unknown"}`;
    };


    // ==================================================
    // STATUS
    // ==================================================

    const getStatusLabel = (user) => {

        return user.isActive
            ? "Active"
            : "Blocked";
    };


    // ==================================================
    // USER COUNTS
    // ==================================================

    const userCounts = useMemo(() => {

        return {
            total: users.length,

            active: users.filter(
                (user) =>
                    user.isActive
            ).length,

            blocked: users.filter(
                (user) =>
                    !user.isActive
            ).length,

            parents: users.filter(
                (user) =>
                    user.role === "parent"
            ).length,

            therapists: users.filter(
                (user) =>
                    user.role === "therapist"
            ).length,

            doctors: users.filter(
                (user) =>
                    user.role === "doctor"
            ).length,

            admins: users.filter(
                (user) =>
                    user.role === "admin"
            ).length,
        };

    }, [users]);


    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div className="admin-user-management">

            {/* =================================================
                SIDEBAR
            ================================================= */}

            <AdminSidebar />


            {/* =================================================
                MAIN CONTENT
            ================================================= */}

            <main className="admin-user-main">

                {/* =================================================
                    PAGE HEADER
                ================================================= */}

                <section className="user-page-header">

                    <div className="user-header-left">

                        <div className="user-header-icon">
                            <FaUsers />
                        </div>

                        <div>

                            <p className="user-header-eyebrow">
                                CAREBRIDGE AI
                            </p>

                            <h1>
                                User Management
                            </h1>

                            <p>
                                Manage parents, therapists,
                                doctors and administrators.
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        className="refresh-users-btn"
                        onClick={() =>
                            fetchUsers(true)
                        }
                        disabled={refreshing}
                    >

                        <FaSyncAlt
                            className={
                                refreshing
                                    ? "spin"
                                    : ""
                            }
                        />

                        {refreshing
                            ? "Refreshing..."
                            : "Refresh"}

                    </button>

                </section>


                {/* =================================================
                    GLOBAL MESSAGES
                ================================================= */}

                {actionMessage && (
                    <div className="user-success-message">

                        <FaCheckCircle />

                        <span>
                            {actionMessage}
                        </span>

                        <button
                            type="button"
                            onClick={() =>
                                setActionMessage("")
                            }
                        >
                            <FaTimes />
                        </button>

                    </div>
                )}


                {actionError && (
                    <div className="user-error-message">

                        <FaExclamationTriangle />

                        <span>
                            {actionError}
                        </span>

                        <button
                            type="button"
                            onClick={() =>
                                setActionError("")
                            }
                        >
                            <FaTimes />
                        </button>

                    </div>
                )}


                {/* =================================================
                    STATISTICS
                ================================================= */}

                <section className="user-stat-grid">

                    <div className="user-stat-card">

                        <div className="user-stat-icon total">
                            <FaUsers />
                        </div>

                        <div>
                            <span>
                                Total Users
                            </span>

                            <strong>
                                {userCounts.total}
                            </strong>
                        </div>

                    </div>


                    <div className="user-stat-card">

                        <div className="user-stat-icon active">
                            <FaUserCheck />
                        </div>

                        <div>
                            <span>
                                Active
                            </span>

                            <strong>
                                {userCounts.active}
                            </strong>
                        </div>

                    </div>


                    <div className="user-stat-card">

                        <div className="user-stat-icon blocked">
                            <FaUserTimes />
                        </div>

                        <div>
                            <span>
                                Blocked
                            </span>

                            <strong>
                                {userCounts.blocked}
                            </strong>
                        </div>

                    </div>


                    <div className="user-stat-card">

                        <div className="user-stat-icon parent">
                            <FaUsers />
                        </div>

                        <div>
                            <span>
                                Parents
                            </span>

                            <strong>
                                {userCounts.parents}
                            </strong>
                        </div>

                    </div>


                    <div className="user-stat-card">

                        <div className="user-stat-icon therapist">
                            <FaUserNurse />
                        </div>

                        <div>
                            <span>
                                Therapists
                            </span>

                            <strong>
                                {userCounts.therapists}
                            </strong>
                        </div>

                    </div>


                    <div className="user-stat-card">

                        <div className="user-stat-icon doctor">
                            <FaUserMd />
                        </div>

                        <div>
                            <span>
                                Doctors
                            </span>

                            <strong>
                                {userCounts.doctors}
                            </strong>
                        </div>

                    </div>


                    <div className="user-stat-card">

                        <div className="user-stat-icon admin">
                            <FaUserShield />
                        </div>

                        <div>
                            <span>
                                Admins
                            </span>

                            <strong>
                                {userCounts.admins}
                            </strong>
                        </div>

                    </div>

                </section>


                {/* =================================================
                    FILTER BAR
                ================================================= */}

                <section className="user-filter-card">

                    <div className="user-search-wrapper">

                        <FaSearch />

                        <input
                            type="text"
                            placeholder="Search by name, email or mobile..."
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target.value
                                )
                            }
                        />

                        {search && (
                            <button
                                type="button"
                                className="clear-search-btn"
                                onClick={() =>
                                    setSearch("")
                                }
                            >
                                <FaTimes />
                            </button>
                        )}

                    </div>


                    <div className="user-filter-control">

                        <label>
                            Role
                        </label>

                        <select
                            value={roleFilter}
                            onChange={(event) =>
                                setRoleFilter(
                                    event.target.value
                                )
                            }
                        >

                            <option value="all">
                                All Roles
                            </option>

                            <option value="parent">
                                Parents
                            </option>

                            <option value="therapist">
                                Therapists
                            </option>

                            <option value="doctor">
                                Doctors
                            </option>

                            <option value="admin">
                                Admins
                            </option>

                        </select>

                    </div>


                    <div className="user-filter-control">

                        <label>
                            Status
                        </label>

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(
                                    event.target.value
                                )
                            }
                        >

                            <option value="all">
                                All Status
                            </option>

                            <option value="active">
                                Active
                            </option>

                            <option value="inactive">
                                Blocked
                            </option>

                        </select>

                    </div>

                </section>


                {/* =================================================
                    USER TABLE
                ================================================= */}

                <section className="user-table-card">

                    <div className="user-table-header">

                        <div>

                            <h2>
                                Registered Users
                            </h2>

                            <p>
                                {users.length} user
                                {users.length !== 1
                                    ? "s"
                                    : ""}{" "}
                                found
                            </p>

                        </div>

                        <div className="secure-badge">

                            <FaShieldAlt />

                            Admin Only

                        </div>

                    </div>


                    {loading ? (

                        <div className="user-loading">

                            <div className="loading-spinner"></div>

                            <p>
                                Loading users...
                            </p>

                        </div>

                    ) : error ? (

                        <div className="user-empty-state error-state">

                            <FaExclamationTriangle />

                            <h3>
                                Unable to Load Users
                            </h3>

                            <p>
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    fetchUsers(true)
                                }
                            >
                                <FaSyncAlt />
                                Try Again
                            </button>

                        </div>

                    ) : users.length === 0 ? (

                        <div className="user-empty-state">

                            <FaUsers />

                            <h3>
                                No Users Found
                            </h3>

                            <p>
                                Try changing your
                                search or filters.
                            </p>

                        </div>

                    ) : (

                        <div className="user-table-wrapper">

                            <table className="user-table">

                                <thead>

                                    <tr>

                                        <th>
                                            User
                                        </th>

                                        <th>
                                            Contact
                                        </th>

                                        <th>
                                            Role
                                        </th>

                                        <th>
                                            Status
                                        </th>

                                        <th>
                                            Registration Date
                                        </th>

                                        <th>
                                            Last Login
                                        </th>

                                        <th>
                                            Actions
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {users.map(
                                        (user) => (

                                            <tr
                                                key={
                                                    user._id
                                                }
                                            >

                                                {/* USER */}

                                                <td>

                                                    <div className="table-user">

                                                        <div className="table-user-avatar">

                                                            {user.name
                                                                ?.charAt(
                                                                    0
                                                                )
                                                                ?.toUpperCase() ||
                                                                "U"}

                                                        </div>

                                                        <div>

                                                            <strong>
                                                                {
                                                                    user.name
                                                                }
                                                            </strong>

                                                            <span>
                                                                ID:{" "}
                                                                {String(
                                                                    user._id
                                                                ).slice(
                                                                    -8
                                                                )}
                                                            </span>

                                                        </div>

                                                    </div>

                                                </td>


                                                {/* CONTACT */}

                                                <td>

                                                    <div className="table-contact">

                                                        <span>
                                                            <FaEnvelope />
                                                            {
                                                                user.email
                                                            }
                                                        </span>

                                                        <span>
                                                            <FaPhone />
                                                            {
                                                                user.phone ||
                                                                "N/A"
                                                            }
                                                        </span>

                                                    </div>

                                                </td>


                                                {/* ROLE */}

                                                <td>

                                                    <span
                                                        className={`user-role-badge ${getRoleClass(
                                                            user.role
                                                        )}`}
                                                    >

                                                        {
                                                            getRoleIcon(
                                                                user.role
                                                            )
                                                        }

                                                        {
                                                            getRoleLabel(
                                                                user.role
                                                            )
                                                        }

                                                    </span>

                                                </td>


                                                {/* STATUS */}

                                                <td>

                                                    <span
                                                        className={
                                                            user.isActive
                                                                ? "user-status active"
                                                                : "user-status blocked"
                                                        }
                                                    >

                                                        <span className="status-dot"></span>

                                                        {
                                                            getStatusLabel(
                                                                user
                                                            )
                                                        }

                                                    </span>

                                                </td>


                                                {/* REGISTRATION */}

                                                <td>

                                                    <div className="table-date">

                                                        <FaCalendarCheck />

                                                        <span>
                                                            {formatDate(
                                                                user.createdAt
                                                            )}
                                                        </span>

                                                    </div>

                                                </td>


                                                {/* LAST LOGIN */}

                                                <td>

                                                    <div className="table-date">

                                                        <FaClock />

                                                        <span>
                                                            {formatDateTime(
                                                                user.lastLogin
                                                            )}
                                                        </span>

                                                    </div>

                                                </td>


                                                {/* ACTIONS */}

                                                <td>

                                                    <div className="user-action-buttons">

                                                        <button
                                                            type="button"
                                                            className="action-view"
                                                            title="View User"
                                                            onClick={() =>
                                                                openViewModal(
                                                                    user
                                                                )
                                                            }
                                                        >
                                                            <FaEye />
                                                        </button>


                                                        <button
                                                            type="button"
                                                            className="action-edit"
                                                            title="Edit User"
                                                            onClick={() =>
                                                                openEditModal(
                                                                    user
                                                                )
                                                            }
                                                        >
                                                            <FaEdit />
                                                        </button>


                                                        {user.isActive ? (

                                                            <button
                                                                type="button"
                                                                className="action-block"
                                                                title="Block User"
                                                                onClick={() =>
                                                                    handleStatusChange(
                                                                        user,
                                                                        false
                                                                    )
                                                                }
                                                            >
                                                                <FaBan />
                                                            </button>

                                                        ) : (

                                                            <button
                                                                type="button"
                                                                className="action-activate"
                                                                title="Activate User"
                                                                onClick={() =>
                                                                    handleStatusChange(
                                                                        user,
                                                                        true
                                                                    )
                                                                }
                                                            >
                                                                <FaCheckCircle />
                                                            </button>

                                                        )}


                                                        <button
                                                            type="button"
                                                            className="action-password"
                                                            title="Reset Password"
                                                            onClick={() =>
                                                                openPasswordModal(
                                                                    user
                                                                )
                                                            }
                                                        >
                                                            <FaKey />
                                                        </button>


                                                        <button
                                                            type="button"
                                                            className="action-delete"
                                                            title="Delete User"
                                                            onClick={() =>
                                                                openDeleteModal(
                                                                    user
                                                                )
                                                            }
                                                        >
                                                            <FaTrash />
                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>

                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>


            {/* =====================================================
                VIEW USER MODAL
            ===================================================== */}

            {showViewModal && selectedUser && (

                <div
                    className="admin-modal-overlay"
                    onMouseDown={(event) => {

                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            closeViewModal();
                        }

                    }}
                >

                    <div className="admin-user-modal view-user-modal">

                        <div className="modal-header">

                            <div>

                                <span>
                                    USER PROFILE
                                </span>

                                <h2>
                                    User Details
                                </h2>

                            </div>

                            <button
                                type="button"
                                onClick={
                                    closeViewModal
                                }
                            >
                                <FaTimes />
                            </button>

                        </div>


                        <div className="modal-body">

                            <div className="profile-summary">

                                <div className="profile-avatar">

                                    {selectedUser.name
                                        ?.charAt(0)
                                        ?.toUpperCase() ||
                                        "U"}

                                </div>

                                <div>

                                    <h3>
                                        {
                                            selectedUser.name
                                        }
                                    </h3>

                                    <span
                                        className={`user-role-badge ${getRoleClass(
                                            selectedUser.role
                                        )}`}
                                    >

                                        {
                                            getRoleIcon(
                                                selectedUser.role
                                            )
                                        }

                                        {
                                            getRoleLabel(
                                                selectedUser.role
                                            )
                                        }

                                    </span>

                                </div>

                                <span
                                    className={
                                        selectedUser.isActive
                                            ? "user-status active"
                                            : "user-status blocked"
                                    }
                                >

                                    <span className="status-dot"></span>

                                    {
                                        getStatusLabel(
                                            selectedUser
                                        )
                                    }

                                </span>

                            </div>


                            <div className="profile-info-grid">

                                <div className="profile-info-item">

                                    <span>
                                        <FaEnvelope />
                                        Email
                                    </span>

                                    <strong>
                                        {
                                            selectedUser.email
                                        }
                                    </strong>

                                </div>


                                <div className="profile-info-item">

                                    <span>
                                        <FaPhone />
                                        Mobile
                                    </span>

                                    <strong>
                                        {
                                            selectedUser.phone ||
                                            "N/A"
                                        }
                                    </strong>

                                </div>


                                <div className="profile-info-item">

                                    <span>
                                        Registration Date
                                    </span>

                                    <strong>
                                        {formatDate(
                                            selectedUser.createdAt
                                        )}
                                    </strong>

                                </div>


                                <div className="profile-info-item">

                                    <span>
                                        Last Login
                                    </span>

                                    <strong>
                                        {formatDateTime(
                                            selectedUser.lastLogin
                                        )}
                                    </strong>

                                </div>


                                <div className="profile-info-item">

                                    <span>
                                        Language
                                    </span>

                                    <strong>
                                        {selectedUser.language ||
                                            "English"}
                                    </strong>

                                </div>


                                <div className="profile-info-item">

                                    <span>
                                        Verification
                                    </span>

                                    <strong>
                                        {
                                            selectedUser.verificationStatus ||
                                            "N/A"
                                        }
                                    </strong>

                                </div>

                            </div>


                            {/* DETAILS */}

                            {detailsLoading ? (

                                <div className="details-loading">

                                    <div className="loading-spinner"></div>

                                    <p>
                                        Loading user activity...
                                    </p>

                                </div>

                            ) : (

                                <>

                                    {/* STATISTICS */}

                                    <div className="detail-stat-grid">

                                        <div>

                                            <FaCalendarCheck />

                                            <strong>
                                                {
                                                    userActivity
                                                        ?.statistics
                                                        ?.appointments ||
                                                    userAppointments.length
                                                }
                                            </strong>

                                            <span>
                                                Appointments
                                            </span>

                                        </div>


                                        <div>

                                            <FaShoppingCart />

                                            <strong>
                                                {
                                                    userActivity
                                                        ?.statistics
                                                        ?.orders ||
                                                    userOrders.length
                                                }
                                            </strong>

                                            <span>
                                                Orders
                                            </span>

                                        </div>


                                        <div>

                                            <FaChild />

                                            <strong>
                                                {
                                                    userActivity
                                                        ?.statistics
                                                        ?.children ||
                                                    userChildren.length
                                                }
                                            </strong>

                                            <span>
                                                Children
                                            </span>

                                        </div>


                                        <div>

                                            <FaHeart />

                                            <strong>
                                                {
                                                    userActivity
                                                        ?.statistics
                                                        ?.donations ||
                                                    userDonations.length
                                                }
                                            </strong>

                                            <span>
                                                Donations
                                            </span>

                                        </div>

                                    </div>


                                    {/* ACTIVITY */}

                                    <div className="detail-section">

                                        <div className="detail-section-header">

                                            <h3>
                                                <FaHistory />
                                                Recent Activity
                                            </h3>

                                        </div>


                                        {userActivity
                                            ?.activity
                                            ?.length ? (

                                            <div className="activity-list">

                                                {userActivity.activity.map(
                                                    (
                                                        activity,
                                                        index
                                                    ) => (

                                                        <div
                                                            className="activity-item"
                                                            key={
                                                                `${activity.type}-${index}`
                                                            }
                                                        >

                                                            <div className="activity-icon">
                                                                <FaHistory />
                                                            </div>

                                                            <div>

                                                                <strong>
                                                                    {
                                                                        activity.title
                                                                    }
                                                                </strong>

                                                                <p>
                                                                    {
                                                                        activity.description
                                                                    }
                                                                </p>

                                                                <small>
                                                                    {formatDateTime(
                                                                        activity.date
                                                                    )}
                                                                </small>

                                                            </div>

                                                        </div>

                                                    )
                                                )}

                                            </div>

                                        ) : (

                                            <div className="detail-empty">
                                                No activity recorded.
                                            </div>

                                        )}

                                    </div>


                                    {/* APPOINTMENTS */}

                                    <div className="detail-section">

                                        <div className="detail-section-header">

                                            <h3>
                                                <FaCalendarCheck />
                                                Appointments
                                            </h3>

                                        </div>


                                        {userAppointments.length ? (

                                            <div className="detail-list">

                                                {userAppointments
                                                    .slice(0, 5)
                                                    .map(
                                                        (
                                                            appointment
                                                        ) => (

                                                            <div
                                                                className="detail-list-item"
                                                                key={
                                                                    appointment._id
                                                                }
                                                            >

                                                                <div>

                                                                    <strong>
                                                                        Appointment
                                                                    </strong>

                                                                    <span>
                                                                        {
                                                                            appointment.status ||
                                                                            "N/A"
                                                                        }
                                                                    </span>

                                                                </div>

                                                                <small>
                                                                    {formatDateTime(
                                                                        appointment.createdAt
                                                                    )}
                                                                </small>

                                                            </div>

                                                        )
                                                    )}

                                            </div>

                                        ) : (

                                            <div className="detail-empty">
                                                No appointments found.
                                            </div>

                                        )}

                                    </div>


                                    {/* ORDERS */}

                                    <div className="detail-section">

                                        <div className="detail-section-header">

                                            <h3>
                                                <FaShoppingCart />
                                                Orders
                                            </h3>

                                        </div>


                                        {userOrders.length ? (

                                            <div className="detail-list">

                                                {userOrders
                                                    .slice(0, 5)
                                                    .map(
                                                        (order) => (

                                                            <div
                                                                className="detail-list-item"
                                                                key={
                                                                    order._id
                                                                }
                                                            >

                                                                <div>

                                                                    <strong>
                                                                        {
                                                                            order.orderNumber ||
                                                                            "Order"
                                                                        }
                                                                    </strong>

                                                                    <span>
                                                                        {
                                                                            order.status ||
                                                                            "N/A"
                                                                        }
                                                                    </span>

                                                                </div>

                                                                <small>
                                                                    {formatDate(
                                                                        order.createdAt
                                                                    )}
                                                                </small>

                                                            </div>

                                                        )
                                                    )}

                                            </div>

                                        ) : (

                                            <div className="detail-empty">
                                                No orders found.
                                            </div>

                                        )}

                                    </div>


                                    {/* CHILDREN */}

                                    <div className="detail-section">

                                        <div className="detail-section-header">

                                            <h3>
                                                <FaChild />
                                                Children
                                            </h3>

                                        </div>


                                        {userChildren.length ? (

                                            <div className="detail-list">

                                                {userChildren
                                                    .slice(0, 5)
                                                    .map(
                                                        (child) => (

                                                            <div
                                                                className="detail-list-item"
                                                                key={
                                                                    child._id
                                                                }
                                                            >

                                                                <div>

                                                                    <strong>
                                                                        {
                                                                            child.name
                                                                        }
                                                                    </strong>

                                                                    <span>
                                                                        Child Profile
                                                                    </span>

                                                                </div>

                                                                <small>
                                                                    {formatDate(
                                                                        child.createdAt
                                                                    )}
                                                                </small>

                                                            </div>

                                                        )
                                                    )}

                                            </div>

                                        ) : (

                                            <div className="detail-empty">
                                                No children found.
                                            </div>

                                        )}

                                    </div>


                                    {/* DONATIONS */}

                                    <div className="detail-section">

                                        <div className="detail-section-header">

                                            <h3>
                                                <FaHeart />
                                                Donations
                                            </h3>

                                        </div>


                                        {userDonations.length ? (

                                            <div className="detail-list">

                                                {userDonations
                                                    .slice(0, 5)
                                                    .map(
                                                        (
                                                            donation
                                                        ) => (

                                                            <div
                                                                className="detail-list-item"
                                                                key={
                                                                    donation._id
                                                                }
                                                            >

                                                                <div>

                                                                    <strong>
                                                                        Donation
                                                                    </strong>

                                                                    <span>
                                                                        {
                                                                            donation.status ||
                                                                            "N/A"
                                                                        }
                                                                    </span>

                                                                </div>

                                                                <small>
                                                                    {formatDate(
                                                                        donation.createdAt
                                                                    )}
                                                                </small>

                                                            </div>

                                                        )
                                                    )}

                                            </div>

                                        ) : (

                                            <div className="detail-empty">
                                                No donations found.
                                            </div>

                                        )}

                                    </div>


                                    {/* REPORT SUMMARY */}

                                    {userReports?.summary && (

                                        <div className="detail-section">

                                            <div className="detail-section-header">

                                                <h3>
                                                    <FaChartBar />
                                                    Report Summary
                                                </h3>

                                            </div>

                                            <div className="report-summary-grid">

                                                <div>
                                                    <span>
                                                        Total Orders
                                                    </span>
                                                    <strong>
                                                        {
                                                            userReports.summary.orders
                                                        }
                                                    </strong>
                                                </div>

                                                <div>
                                                    <span>
                                                        Total Appointments
                                                    </span>
                                                    <strong>
                                                        {
                                                            userReports.summary.appointments
                                                        }
                                                    </strong>
                                                </div>

                                                <div>
                                                    <span>
                                                        Total Children
                                                    </span>
                                                    <strong>
                                                        {
                                                            userReports.summary.children
                                                        }
                                                    </strong>
                                                </div>

                                                <div>
                                                    <span>
                                                        Order Value
                                                    </span>
                                                    <strong>
                                                        ₹
                                                        {Number(
                                                            userReports
                                                                .summary
                                                                .totalOrderValue ||
                                                            0
                                                        ).toLocaleString(
                                                            "en-IN"
                                                        )}
                                                    </strong>
                                                </div>

                                            </div>

                                        </div>

                                    )}

                                </>

                            )}

                        </div>


                        <div className="modal-footer">

                            <button
                                type="button"
                                className="modal-secondary-btn"
                                onClick={
                                    closeViewModal
                                }
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                className="modal-primary-btn"
                                onClick={() => {

                                    closeViewModal();

                                    openEditModal(
                                        selectedUser
                                    );

                                }}
                            >
                                <FaEdit />
                                Edit User
                            </button>

                        </div>

                    </div>

                </div>

            )}


            {/* =====================================================
                EDIT USER MODAL
            ===================================================== */}

            {showEditModal && selectedUser && (

                <div className="admin-modal-overlay">

                    <div className="admin-user-modal edit-user-modal">

                        <div className="modal-header">

                            <div>

                                <span>
                                    USER MANAGEMENT
                                </span>

                                <h2>
                                    Edit User
                                </h2>

                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowEditModal(
                                        false
                                    )
                                }
                            >
                                <FaTimes />
                            </button>

                        </div>


                        <form
                            onSubmit={
                                handleSaveUser
                            }
                        >

                            <div className="modal-body">

                                <div className="edit-form-grid">

                                    <div className="form-group">

                                        <label>
                                            Full Name
                                        </label>

                                        <input
                                            type="text"
                                            name="name"
                                            value={
                                                editForm.name
                                            }
                                            onChange={
                                                handleEditChange
                                            }
                                            required
                                        />

                                    </div>


                                    <div className="form-group">

                                        <label>
                                            Email
                                        </label>

                                        <input
                                            type="email"
                                            name="email"
                                            value={
                                                editForm.email
                                            }
                                            onChange={
                                                handleEditChange
                                            }
                                            required
                                        />

                                    </div>


                                    <div className="form-group">

                                        <label>
                                            Mobile
                                        </label>

                                        <input
                                            type="text"
                                            name="phone"
                                            value={
                                                editForm.phone
                                            }
                                            onChange={
                                                handleEditChange
                                            }
                                            required
                                        />

                                    </div>


                                    <div className="form-group">

                                        <label>
                                            Role
                                        </label>

                                        <select
                                            name="role"
                                            value={
                                                editForm.role
                                            }
                                            onChange={
                                                handleEditChange
                                            }
                                        >

                                            <option value="parent">
                                                Parent
                                            </option>

                                            <option value="therapist">
                                                Therapist
                                            </option>

                                            <option value="doctor">
                                                Doctor
                                            </option>

                                            <option value="admin">
                                                Admin
                                            </option>

                                        </select>

                                    </div>


                                    <div className="form-group">

                                        <label>
                                            Language
                                        </label>

                                        <select
                                            name="language"
                                            value={
                                                editForm.language
                                            }
                                            onChange={
                                                handleEditChange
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


                                    <div className="form-group">

                                        <label>
                                            Verification Status
                                        </label>

                                        <select
                                            name="verificationStatus"
                                            value={
                                                editForm.verificationStatus
                                            }
                                            onChange={
                                                handleEditChange
                                            }
                                        >

                                            <option value="pending">
                                                Pending
                                            </option>

                                            <option value="verified">
                                                Verified
                                            </option>

                                            <option value="rejected">
                                                Rejected
                                            </option>

                                        </select>

                                    </div>


                                    <div className="form-group full-width">

                                        <label>
                                            Specialization
                                        </label>

                                        <input
                                            type="text"
                                            name="specialization"
                                            value={
                                                editForm.specialization
                                            }
                                            onChange={
                                                handleEditChange
                                            }
                                            placeholder="e.g. Speech Therapy"
                                        />

                                    </div>

                                </div>


                                <div className="edit-account-status">

                                    <div>

                                        <strong>
                                            Account Status
                                        </strong>

                                        <span>
                                            Activate or block
                                            this user account.
                                        </span>

                                    </div>

                                    <label className="toggle-switch">

                                        <input
                                            type="checkbox"
                                            checked={
                                                editForm.isActive
                                            }
                                            onChange={(event) =>
                                                setEditForm(
                                                    (
                                                        previous
                                                    ) => ({
                                                        ...previous,
                                                        isActive:
                                                            event
                                                                .target
                                                                .checked,
                                                    })
                                                )
                                            }
                                        />

                                        <span className="toggle-slider"></span>

                                    </label>

                                    <strong className="toggle-status-text">
                                        {editForm.isActive
                                            ? "Active"
                                            : "Blocked"}
                                    </strong>

                                </div>

                            </div>


                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="modal-secondary-btn"
                                    onClick={() =>
                                        setShowEditModal(
                                            false
                                        )
                                    }
                                    disabled={
                                        actionLoading
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="modal-primary-btn"
                                    disabled={
                                        actionLoading
                                    }
                                >

                                    {actionLoading ? (
                                        <>
                                            <span className="button-spinner"></span>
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

                </div>

            )}


            {/* =====================================================
                RESET PASSWORD MODAL
            ===================================================== */}

            {showPasswordModal && selectedUser && (

                <div className="admin-modal-overlay">

                    <div className="admin-user-modal password-modal">

                        <div className="modal-header">

                            <div>

                                <span>
                                    SECURITY
                                </span>

                                <h2>
                                    Reset Password
                                </h2>

                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPasswordModal(
                                        false
                                    )
                                }
                            >
                                <FaTimes />
                            </button>

                        </div>


                        <form
                            onSubmit={
                                handleResetPassword
                            }
                        >

                            <div className="modal-body">

                                <div className="password-user-info">

                                    <div className="small-avatar">

                                        {selectedUser.name
                                            ?.charAt(0)
                                            ?.toUpperCase()}

                                    </div>

                                    <div>

                                        <strong>
                                            {
                                                selectedUser.name
                                            }
                                        </strong>

                                        <span>
                                            {
                                                selectedUser.email
                                            }
                                        </span>

                                    </div>

                                </div>


                                <div className="security-warning">

                                    <FaShieldAlt />

                                    <p>
                                        Set a new password
                                        for this user.
                                        The password will
                                        be securely hashed
                                        before it is stored.
                                    </p>

                                </div>


                                <div className="form-group">

                                    <label>
                                        New Password
                                    </label>

                                    <input
                                        type="password"
                                        value={
                                            newPassword
                                        }
                                        onChange={(event) =>
                                            setNewPassword(
                                                event.target
                                                    .value
                                            )
                                        }
                                        placeholder="Minimum 8 characters"
                                        minLength="8"
                                        required
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Confirm Password
                                    </label>

                                    <input
                                        type="password"
                                        value={
                                            confirmPassword
                                        }
                                        onChange={(event) =>
                                            setConfirmPassword(
                                                event.target
                                                    .value
                                            )
                                        }
                                        placeholder="Re-enter password"
                                        minLength="8"
                                        required
                                    />

                                </div>

                            </div>


                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="modal-secondary-btn"
                                    onClick={() =>
                                        setShowPasswordModal(
                                            false
                                        )
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="modal-primary-btn"
                                    disabled={
                                        actionLoading
                                    }
                                >

                                    {actionLoading ? (
                                        <>
                                            <span className="button-spinner"></span>
                                            Resetting...
                                        </>
                                    ) : (
                                        <>
                                            <FaKey />
                                            Reset Password
                                        </>
                                    )}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* =====================================================
                DELETE MODAL
            ===================================================== */}

            {showDeleteModal && selectedUser && (

                <div className="admin-modal-overlay">

                    <div className="admin-user-modal delete-modal">

                        <div className="delete-icon">
                            <FaTrash />
                        </div>

                        <h2>
                            Delete User?
                        </h2>

                        <p>
                            You are about to permanently
                            delete:
                        </p>

                        <strong>
                            {selectedUser.name}
                        </strong>

                        <span>
                            {selectedUser.email}
                        </span>

                        <div className="delete-warning">

                            <FaExclamationTriangle />

                            <p>
                                This action cannot be
                                undone. Please make sure
                                this user should be
                                permanently removed.
                            </p>

                        </div>


                        <div className="delete-modal-actions">

                            <button
                                type="button"
                                className="modal-secondary-btn"
                                onClick={() =>
                                    setShowDeleteModal(
                                        false
                                    )
                                }
                                disabled={
                                    actionLoading
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="delete-confirm-btn"
                                onClick={
                                    handleDeleteUser
                                }
                                disabled={
                                    actionLoading
                                }
                            >

                                {actionLoading ? (
                                    <>
                                        <span className="button-spinner"></span>
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <FaTrash />
                                        Delete Permanently
                                    </>
                                )}

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdminUserManagement;