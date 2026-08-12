import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaHeart,
    FaPlus,
    FaCheck,
    FaHandsHelping,
    FaSchool,
    FaHandHoldingHeart,
    FaUserShield,
    FaTimes,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";
import adminService from "../../services/adminService";
import "./AdminDashboard.css";
import "./AdminCommon.css";

function AdminDonations() {
    const navigate = useNavigate();
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        donorName: "",
        donorEmail: "",
        donorPhone: "",
        type: "money",
        amount: 2500,
        productName: "",
        therapySessionsCount: 0,
        targetAudience: "rural_families",
        message: "",
        allocatedTo: "",
    });
    const [message, setMessage] = useState({ text: "", type: "" });

    const loadDonations = async () => {
        try {
            setLoading(true);
            const data = await adminService.getDonations();
            setDonations(data.donations || []);
        } catch (err) {
            console.error("LOAD DONATIONS ERROR:", err);
            setMessage({
                text: err.response?.data?.message || "Failed to load donations",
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
        loadDonations();
    }, []);

    const handleCreateDonation = async (e) => {
        e.preventDefault();
        try {
            await adminService.createDonation(formData);
            setMessage({ text: "Donation record recorded successfully!", type: "success" });
            setShowModal(false);
            loadDonations();
        } catch (err) {
            setMessage({
                text: err.response?.data?.message || "Failed to record donation",
                type: "error",
            });
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        let allocatedTo = "";
        if (newStatus === "allocated") {
            allocatedTo = window.prompt("Enter recipient family, NGO, or school name:") || "";
        }

        try {
            await adminService.updateDonationStatus(id, newStatus, allocatedTo);
            setMessage({ text: `Donation status updated to ${newStatus}.`, type: "success" });
            loadDonations();
        } catch (err) {
            setMessage({
                text: err.response?.data?.message || "Failed to update donation",
                type: "error",
            });
        }
    };

    const totalMoney = donations.reduce((sum, d) => sum + (d.amount || 0), 0);
    const ruralSponsored = donations.filter((d) => d.targetAudience === "rural_families").length;

    return (
        <div className="admin-dashboard">
            <AdminSidebar />

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h1>Donation & Community Sponsorship Management</h1>
                        <p>Track subsidized therapy equipment, therapy session sponsorships, and NGO support.</p>
                    </div>

                    <div className="admin-header-right">
                        <button className="admin-btn admin-btn-primary" onClick={() => setShowModal(true)}>
                            <FaPlus /> Record Donation
                        </button>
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
                        <div className="stat-icon" style={{ background: "#fef2f2", color: "#e11d48" }}><FaHeart /></div>
                        <div className="stat-content">
                            <span>Total Donations</span>
                            <strong>{donations.length}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#ecfdf5", color: "#059669" }}><FaHandHoldingHeart /></div>
                        <div className="stat-content">
                            <span>Total Funds Raised</span>
                            <strong style={{ color: "#059669" }}>₹{totalMoney.toLocaleString()}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#eff6ff", color: "#2563eb" }}><FaHandsHelping /></div>
                        <div className="stat-content">
                            <span>Rural Families Sponsored</span>
                            <strong>{ruralSponsored}</strong>
                        </div>
                    </div>
                </div>

                {/* TABLE */}
                <div className="admin-table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Donor</th>
                                <th>Type</th>
                                <th>Value / Detail</th>
                                <th>Beneficiary Focus</th>
                                <th>Status</th>
                                <th>Allocated Recipient</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center", padding: "40px" }}>
                                        Loading donations...
                                    </td>
                                </tr>
                            ) : donations.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center", padding: "40px" }}>
                                        No donation records found. Click "Record Donation" to register an initiative.
                                    </td>
                                </tr>
                            ) : (
                                donations.map((d) => (
                                    <tr key={d._id}>
                                        <td>
                                            <div style={{ fontWeight: 650, color: "#1e293b" }}>{d.donorName}</div>
                                            <div style={{ fontSize: "11px", color: "#64748b" }}>{d.donorEmail || d.donorPhone || "Anonymous"}</div>
                                        </td>
                                        <td>
                                            <span className="badge-pill badge-info" style={{ textTransform: "capitalize" }}>
                                                {d.type.replace("_", " ")}
                                            </span>
                                        </td>
                                        <td>
                                            {d.type === "money" ? (
                                                <strong style={{ color: "#10b981" }}>₹{d.amount}</strong>
                                            ) : d.type === "therapy_session" ? (
                                                <strong>{d.therapySessionsCount} Sessions Sponsored</strong>
                                            ) : (
                                                <strong>{d.productName || "Therapy Kit"}</strong>
                                            )}
                                        </td>
                                        <td>
                                            <span style={{ textTransform: "capitalize", fontSize: "12px", color: "#475569" }}>
                                                {d.targetAudience.replace("_", " ")}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`badge-pill ${
                                                    d.status === "completed"
                                                        ? "badge-success"
                                                        : d.status === "allocated"
                                                        ? "badge-info"
                                                        : "badge-warning"
                                                }`}
                                            >
                                                {d.status}
                                            </span>
                                        </td>
                                        <td>{d.allocatedTo || <span style={{ color: "#94a3b8" }}>Unassigned</span>}</td>
                                        <td>
                                            <select
                                                className="admin-select"
                                                style={{ height: "30px", fontSize: "11px", padding: "0 6px" }}
                                                value={d.status}
                                                onChange={(e) => handleStatusUpdate(d._id, e.target.value)}
                                            >
                                                <option value="received">Received</option>
                                                <option value="allocated">Allocate</option>
                                                <option value="completed">Completed</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* MODAL */}
                {showModal && (
                    <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                            <div className="admin-modal-header">
                                <h3>Record New Donation</h3>
                                <button className="admin-modal-close" onClick={() => setShowModal(false)}>
                                    <FaTimes />
                                </button>
                            </div>
                            <form onSubmit={handleCreateDonation}>
                                <div className="admin-modal-body">
                                    <div className="form-group">
                                        <label>Donor Name *</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            required
                                            value={formData.donorName}
                                            onChange={(e) => setFormData({ ...formData, donorName: e.target.value })}
                                        />
                                    </div>
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                        <div className="form-group">
                                            <label>Email</label>
                                            <input
                                                type="email"
                                                className="form-control"
                                                value={formData.donorEmail}
                                                onChange={(e) => setFormData({ ...formData, donorEmail: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Phone</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.donorPhone}
                                                onChange={(e) => setFormData({ ...formData, donorPhone: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                        <div className="form-group">
                                            <label>Donation Type</label>
                                            <select
                                                className="form-control"
                                                value={formData.type}
                                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                            >
                                                <option value="money">Money (Funds)</option>
                                                <option value="product">Therapy Product Kit</option>
                                                <option value="therapy_session">Therapy Sessions</option>
                                                <option value="sponsor_child">Sponsor Child Program</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>Target Audience</label>
                                            <select
                                                className="form-control"
                                                value={formData.targetAudience}
                                                onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                                            >
                                                <option value="rural_families">Rural & Underserved Families</option>
                                                <option value="ngos">Partner NGOs</option>
                                                <option value="schools">Special Education Schools</option>
                                                <option value="general">General Support Pool</option>
                                            </select>
                                        </div>
                                    </div>

                                    {formData.type === "money" && (
                                        <div className="form-group">
                                            <label>Donation Amount (₹)</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                min="0"
                                                value={formData.amount}
                                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                            />
                                        </div>
                                    )}

                                    {formData.type === "product" && (
                                        <div className="form-group">
                                            <label>Therapy Product / Equipment Name</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. 5x Sensory Compression Swings"
                                                value={formData.productName}
                                                onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                                            />
                                        </div>
                                    )}

                                    {formData.type === "therapy_session" && (
                                        <div className="form-group">
                                            <label>Number of Sessions Sponsored</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                min="1"
                                                value={formData.therapySessionsCount}
                                                onChange={(e) => setFormData({ ...formData, therapySessionsCount: e.target.value })}
                                            />
                                        </div>
                                    )}

                                    <div className="form-group">
                                        <label>Donor Message / Note</label>
                                        <textarea
                                            className="form-control"
                                            rows="2"
                                            value={formData.message}
                                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        ></textarea>
                                    </div>
                                </div>
                                <div className="admin-modal-footer">
                                    <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setShowModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="admin-btn admin-btn-primary">
                                        Save Donation
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AdminDonations;
