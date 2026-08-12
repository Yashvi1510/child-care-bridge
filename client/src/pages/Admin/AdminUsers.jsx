import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaUsers,
    FaSearch,
    FaTrash,
    FaCheckCircle,
    FaBan,
    FaEye,
    FaTimes,
    FaUserShield,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";
import adminService from "../../services/adminService";
import "./AdminDashboard.css";
import "./AdminCommon.css";

function AdminUsers() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedUser, setSelectedUser] = useState(null);
    const [message, setMessage] = useState({ text: "", type: "" });

    const loadUsers = async () => {
        try {
            setLoading(true);
            const data = await adminService.getUsers({
                role: roleFilter,
                status: statusFilter,
                search,
            });
            setUsers(data.users || []);
        } catch (err) {
            console.error("LOAD USERS ERROR:", err);
            setMessage({
                text: err.response?.data?.message || "Failed to load users",
                type: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem("ccb_user");
        if (!storedUser) {
            navigate("/login");
            return;
        }
        const user = JSON.parse(storedUser);
        if (user.role !== "admin") {
            navigate("/login");
            return;
        }
        loadUsers();
    }, [roleFilter, statusFilter]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        loadUsers();
    };

    const handleToggleStatus = async (user) => {
        const newStatus = !user.isActive;
        const confirmMsg = newStatus
            ? `Activate user ${user.name}?`
            : `Deactivate user ${user.name}? They will not be able to log in.`;
        if (!window.confirm(confirmMsg)) return;

        try {
            await adminService.updateUserStatus(user._id, newStatus);
            setMessage({
                text: `User ${user.name} ${newStatus ? "activated" : "deactivated"} successfully.`,
                type: "success",
            });
            loadUsers();
        } catch (err) {
            setMessage({
                text: err.response?.data?.message || "Failed to update user status",
                type: "error",
            });
        }
    };

    const handleDeleteUser = async (user) => {
        if (!window.confirm(`Permanently delete account for ${user.name} (${user.email})? This action cannot be undone.`)) {
            return;
        }

        try {
            await adminService.deleteUser(user._id);
            setMessage({
                text: `User ${user.name} removed successfully.`,
                type: "success",
            });
            if (selectedUser?._id === user._id) {
                setSelectedUser(null);
            }
            loadUsers();
        } catch (err) {
            setMessage({
                text: err.response?.data?.message || "Failed to delete user",
                type: "error",
            });
        }
    };

    const counts = {
        total: users.length,
        parents: users.filter((u) => u.role === "parent").length,
        therapists: users.filter((u) => u.role === "therapist").length,
        doctors: users.filter((u) => u.role === "doctor").length,
        active: users.filter((u) => u.isActive !== false).length,
    };

    return (
        <div className="admin-dashboard">
            <AdminSidebar />

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h1>User Management</h1>
                        <p>Manage registered parents, healthcare professionals, and system administrators.</p>
                    </div>

                    <div className="admin-header-right">
                        <div className="admin-profile">
                            <div className="admin-profile-icon">
                                <FaUserShield />
                            </div>
                            <div>
                                <strong>Administrator</strong>
                                <span>Platform Control</span>
                            </div>
                        </div>
                    </div>
                </header>

                {message.text && (
                    <div className={`admin-alert admin-alert-${message.type}`}>
                        {message.text}
                    </div>
                )}

                {/* STATS OVERVIEW */}
                <div className="admin-stat-grid" style={{ marginBottom: "24px" }}>
                    <div className="admin-stat-card">
                        <div className="stat-icon users"><FaUsers /></div>
                        <div className="stat-content">
                            <span>Total In View</span>
                            <strong>{counts.total}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon parents"><FaUsers /></div>
                        <div className="stat-content">
                            <span>Parents</span>
                            <strong>{counts.parents}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon therapists"><FaUsers /></div>
                        <div className="stat-content">
                            <span>Therapists</span>
                            <strong>{counts.therapists}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon doctors"><FaUsers /></div>
                        <div className="stat-content">
                            <span>Doctors</span>
                            <strong>{counts.doctors}</strong>
                        </div>
                    </div>
                </div>

                {/* TOOLBAR */}
                <div className="admin-toolbar">
                    <form className="admin-toolbar-left" onSubmit={handleSearchSubmit}>
                        <div className="admin-search-box">
                            <FaSearch />
                            <input
                                type="text"
                                className="admin-input"
                                placeholder="Search by name, email, phone..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="admin-btn admin-btn-primary admin-btn-sm">
                            Search
                        </button>
                    </form>

                    <div className="admin-toolbar-right">
                        <select
                            className="admin-select"
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                        >
                            <option value="all">All Roles</option>
                            <option value="parent">Parents</option>
                            <option value="therapist">Therapists</option>
                            <option value="doctor">Doctors</option>
                            <option value="admin">Admins</option>
                        </select>

                        <select
                            className="admin-select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active Only</option>
                            <option value="inactive">Inactive Only</option>
                        </select>
                    </div>
                </div>

                {/* USERS TABLE */}
                <div className="admin-table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Name & Email</th>
                                <th>Role</th>
                                <th>Phone</th>
                                <th>Status</th>
                                <th>Verification</th>
                                <th>Joined</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center", padding: "40px" }}>
                                        Loading users...
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center", padding: "40px" }}>
                                        No users found matching your criteria.
                                    </td>
                                </tr>
                            ) : (
                                users.map((u) => (
                                    <tr key={u._id}>
                                        <td>
                                            <div style={{ fontWeight: 600, color: "#1e293b" }}>{u.name}</div>
                                            <div style={{ fontSize: "11px", color: "#64748b" }}>{u.email}</div>
                                        </td>
                                        <td>
                                            <span
                                                className={`badge-pill ${
                                                    u.role === "admin"
                                                        ? "badge-purple"
                                                        : u.role === "therapist"
                                                        ? "badge-info"
                                                        : u.role === "doctor"
                                                        ? "badge-warning"
                                                        : "badge-success"
                                                }`}
                                            >
                                                {u.role}
                                            </span>
                                        </td>
                                        <td>{u.phone || "—"}</td>
                                        <td>
                                            <span
                                                className={`badge-pill ${
                                                    u.isActive !== false ? "badge-success" : "badge-danger"
                                                }`}
                                            >
                                                {u.isActive !== false ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td>
                                            {u.role === "therapist" || u.role === "doctor" ? (
                                                <span
                                                    className={`badge-pill ${
                                                        u.verificationStatus === "verified"
                                                            ? "badge-success"
                                                            : u.verificationStatus === "rejected"
                                                            ? "badge-danger"
                                                            : "badge-warning"
                                                    }`}
                                                >
                                                    {u.verificationStatus || "pending"}
                                                </span>
                                            ) : (
                                                <span style={{ color: "#94a3b8" }}>N/A</span>
                                            )}
                                        </td>
                                        <td style={{ fontSize: "12px", color: "#64748b" }}>
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", gap: "6px" }}>
                                                <button
                                                    className="admin-btn admin-btn-secondary admin-btn-sm"
                                                    title="View Details"
                                                    onClick={() => setSelectedUser(u)}
                                                >
                                                    <FaEye />
                                                </button>
                                                <button
                                                    className={`admin-btn admin-btn-sm ${
                                                        u.isActive !== false ? "admin-btn-warning" : "admin-btn-success"
                                                    }`}
                                                    title={u.isActive !== false ? "Deactivate" : "Activate"}
                                                    onClick={() => handleToggleStatus(u)}
                                                >
                                                    {u.isActive !== false ? <FaBan /> : <FaCheckCircle />}
                                                </button>
                                                <button
                                                    className="admin-btn admin-btn-danger admin-btn-sm"
                                                    title="Delete User"
                                                    onClick={() => handleDeleteUser(u)}
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* USER DETAIL MODAL */}
                {selectedUser && (
                    <div className="admin-modal-overlay" onClick={() => setSelectedUser(null)}>
                        <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                            <div className="admin-modal-header">
                                <h3>User Details</h3>
                                <button className="admin-modal-close" onClick={() => setSelectedUser(null)}>
                                    <FaTimes />
                                </button>
                            </div>
                            <div className="admin-modal-body">
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Full Name</label>
                                        <div style={{ fontWeight: 600, fontSize: "15px" }}>{selectedUser.name}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Role</label>
                                        <div><span className="badge-pill badge-info">{selectedUser.role}</span></div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Email</label>
                                        <div>{selectedUser.email}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Phone</label>
                                        <div>{selectedUser.phone || "Not provided"}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Account Status</label>
                                        <div>{selectedUser.isActive !== false ? "Active" : "Inactive"}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Registered On</label>
                                        <div>{new Date(selectedUser.createdAt).toLocaleString()}</div>
                                    </div>
                                </div>

                                {selectedUser.specialization && (
                                    <div style={{ marginTop: "12px", padding: "12px", background: "#f8fafc", borderRadius: "8px" }}>
                                        <strong>Specialization:</strong> {selectedUser.specialization}
                                    </div>
                                )}
                            </div>
                            <div className="admin-modal-footer">
                                <button
                                    className="admin-btn admin-btn-secondary"
                                    onClick={() => setSelectedUser(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AdminUsers;
