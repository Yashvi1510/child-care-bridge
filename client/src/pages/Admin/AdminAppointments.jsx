import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaCalendarCheck,
    FaSearch,
    FaEye,
    FaCheck,
    FaTimes,
    FaUserMd,
    FaUserNurse,
    FaChild,
    FaUserShield,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";
import adminService from "../../services/adminService";
import "./AdminDashboard.css";
import "./AdminCommon.css";

function AdminAppointments() {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedAppt, setSelectedAppt] = useState(null);
    const [message, setMessage] = useState({ text: "", type: "" });

    const loadAppointments = async () => {
        try {
            setLoading(true);
            const data = await adminService.getAppointments({
                status: statusFilter,
            });
            setAppointments(data.appointments || []);
        } catch (err) {
            console.error("LOAD APPOINTMENTS ERROR:", err);
            setMessage({
                text: err.response?.data?.message || "Failed to load appointments",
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
        loadAppointments();
    }, [statusFilter]);

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await adminService.updateAppointmentStatus(id, newStatus);
            setMessage({
                text: `Appointment status updated to ${newStatus}.`,
                type: "success",
            });
            loadAppointments();
            if (selectedAppt?._id === id) {
                setSelectedAppt((prev) => ({ ...prev, status: newStatus }));
            }
        } catch (err) {
            setMessage({
                text: err.response?.data?.message || "Failed to update status",
                type: "error",
            });
        }
    };

    const counts = {
        total: appointments.length,
        scheduled: appointments.filter((a) => a.status === "scheduled").length,
        completed: appointments.filter((a) => a.status === "completed").length,
        cancelled: appointments.filter((a) => a.status === "cancelled").length,
    };

    return (
        <div className="admin-dashboard">
            <AdminSidebar />

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h1>Appointment Management</h1>
                        <p>Monitor consultations booked between parents and certified healthcare professionals.</p>
                    </div>

                    <div className="admin-header-right">
                        <div className="admin-profile">
                            <div className="admin-profile-icon">
                                <FaUserShield />
                            </div>
                            <div>
                                <strong>Administrator</strong>
                                <span>Clinic Scheduler</span>
                            </div>
                        </div>
                    </div>
                </header>

                {message.text && (
                    <div className={`admin-alert admin-alert-${message.type}`}>
                        {message.text}
                    </div>
                )}

                {/* STATS */}
                <div className="admin-stat-grid" style={{ marginBottom: "24px" }}>
                    <div className="admin-stat-card">
                        <div className="stat-icon appointments"><FaCalendarCheck /></div>
                        <div className="stat-content">
                            <span>Total Booked</span>
                            <strong>{counts.total}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon active"><FaCalendarCheck /></div>
                        <div className="stat-content">
                            <span>Scheduled</span>
                            <strong>{counts.scheduled}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#ecfdf5", color: "#059669" }}><FaCheck /></div>
                        <div className="stat-content">
                            <span>Completed</span>
                            <strong>{counts.completed}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#fef2f2", color: "#dc2626" }}><FaTimes /></div>
                        <div className="stat-content">
                            <span>Cancelled</span>
                            <strong>{counts.cancelled}</strong>
                        </div>
                    </div>
                </div>

                {/* TOOLBAR */}
                <div className="admin-toolbar">
                    <div className="admin-toolbar-left">
                        <h3 style={{ margin: 0, fontSize: "15px", color: "#334155" }}>
                            Appointments Overview
                        </h3>
                    </div>
                    <div className="admin-toolbar-right">
                        <select
                            className="admin-select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">All Statuses</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                {/* TABLE */}
                <div className="admin-table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Date & Time</th>
                                <th>Parent</th>
                                <th>Child</th>
                                <th>Professional</th>
                                <th>Mode</th>
                                <th>Status</th>
                                <th>Update</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: "center", padding: "40px" }}>
                                        Loading appointments...
                                    </td>
                                </tr>
                            ) : appointments.length === 0 ? (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: "center", padding: "40px" }}>
                                        No appointments found.
                                    </td>
                                </tr>
                            ) : (
                                appointments.map((a) => {
                                    const pro = a.therapist || a.doctor;
                                    const isDoc = Boolean(a.doctor);
                                    return (
                                        <tr key={a._id}>
                                            <td>
                                                <div style={{ fontWeight: 650, color: "#1e293b" }}>
                                                    {new Date(a.appointmentDate).toLocaleDateString()}
                                                </div>
                                                <div style={{ fontSize: "11px", color: "#64748b" }}>
                                                    {a.startTime} - {a.endTime}
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ fontWeight: 500 }}>{a.parent?.name || "Parent"}</div>
                                                <div style={{ fontSize: "11px", color: "#64748b" }}>{a.parent?.phone || a.parent?.email}</div>
                                            </td>
                                            <td>
                                                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                                    <FaChild color="#635bff" />
                                                    <span>{a.child?.name || "Child"} ({a.child?.age || "?"} yrs)</span>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                                    {isDoc ? <FaUserMd color="#f59e0b" /> : <FaUserNurse color="#3b82f6" />}
                                                    <span style={{ fontWeight: 600 }}>{pro?.name || "Specialist"}</span>
                                                </div>
                                                <div style={{ fontSize: "11px", color: "#64748b" }}>{pro?.specialization}</div>
                                            </td>
                                            <td>
                                                <span className="badge-pill badge-info">
                                                    {a.consultationMode || "Online"}
                                                </span>
                                            </td>
                                            <td>
                                                <span
                                                    className={`badge-pill ${
                                                        a.status === "completed"
                                                            ? "badge-success"
                                                            : a.status === "cancelled"
                                                            ? "badge-danger"
                                                            : "badge-warning"
                                                    }`}
                                                >
                                                    {a.status}
                                                </span>
                                            </td>
                                            <td>
                                                <select
                                                    className="admin-select"
                                                    style={{ height: "30px", fontSize: "11px", padding: "0 6px" }}
                                                    value={a.status}
                                                    onChange={(e) => handleStatusUpdate(a._id, e.target.value)}
                                                >
                                                    <option value="scheduled">Scheduled</option>
                                                    <option value="completed">Completed</option>
                                                    <option value="cancelled">Cancelled</option>
                                                </select>
                                            </td>
                                            <td>
                                                <button
                                                    className="admin-btn admin-btn-secondary admin-btn-sm"
                                                    onClick={() => setSelectedAppt(a)}
                                                >
                                                    <FaEye />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* MODAL */}
                {selectedAppt && (
                    <div className="admin-modal-overlay" onClick={() => setSelectedAppt(null)}>
                        <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                            <div className="admin-modal-header">
                                <h3>Appointment Booking Summary</h3>
                                <button className="admin-modal-close" onClick={() => setSelectedAppt(null)}>
                                    <FaTimes />
                                </button>
                            </div>
                            <div className="admin-modal-body">
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Scheduled Date</label>
                                        <div style={{ fontWeight: 600 }}>{new Date(selectedAppt.appointmentDate).toDateString()}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Time Slot</label>
                                        <div>{selectedAppt.startTime} to {selectedAppt.endTime}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Parent Name</label>
                                        <div>{selectedAppt.parent?.name} ({selectedAppt.parent?.phone || selectedAppt.parent?.email})</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Child Name</label>
                                        <div>{selectedAppt.child?.name} ({selectedAppt.child?.gender}, {selectedAppt.child?.age} years old)</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Professional</label>
                                        <div>{selectedAppt.doctor?.name || selectedAppt.therapist?.name}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Consultation Mode</label>
                                        <div>{selectedAppt.consultationMode || "Online Video"}</div>
                                    </div>
                                </div>

                                {selectedAppt.notes && (
                                    <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "8px" }}>
                                        <strong>Parent's Clinical Notes:</strong> {selectedAppt.notes}
                                    </div>
                                )}
                            </div>
                            <div className="admin-modal-footer">
                                <button className="admin-btn admin-btn-secondary" onClick={() => setSelectedAppt(null)}>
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

export default AdminAppointments;
