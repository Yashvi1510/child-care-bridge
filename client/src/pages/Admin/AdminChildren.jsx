import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaChild,
    FaSearch,
    FaEye,
    FaTimes,
    FaHeartbeat,
    FaNotesMedical,
    FaUserShield,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";
import adminService from "../../services/adminService";
import { getImageUrl } from "../../utils/imageUrl";
import "./AdminDashboard.css";
import "./AdminCommon.css";

function AdminChildren() {
    const navigate = useNavigate();
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedChild, setSelectedChild] = useState(null);

    const loadChildren = async () => {
        try {
            setLoading(true);
            const data = await adminService.getChildren();
            setChildren(data.children || []);
        } catch (err) {
            console.error("LOAD CHILDREN ERROR:", err);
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
        loadChildren();
    }, []);

    const filteredChildren = children.filter((c) => {
        if (!search) return true;
        const s = search.toLowerCase();
        return (
            c.name?.toLowerCase().includes(s) ||
            c.parent?.name?.toLowerCase().includes(s) ||
            c.medicalHistory?.some((m) => m.condition?.toLowerCase().includes(s))
        );
    });

    return (
        <div className="admin-dashboard">
            <AdminSidebar />

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h1>Children Profile Records</h1>
                        <p>Overview of developmental milestones, medical conditions, and therapy progress.</p>
                    </div>

                    <div className="admin-header-right">
                        <div className="admin-profile">
                            <div className="admin-profile-icon">
                                <FaUserShield />
                            </div>
                            <div>
                                <strong>Administrator</strong>
                                <span>Child Health Registry</span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* STATS */}
                <div className="admin-stat-grid" style={{ marginBottom: "24px" }}>
                    <div className="admin-stat-card">
                        <div className="stat-icon children"><FaChild /></div>
                        <div className="stat-content">
                            <span>Total Registered</span>
                            <strong>{children.length}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#ecfdf5", color: "#059669" }}><FaHeartbeat /></div>
                        <div className="stat-content">
                            <span>With Recorded Milestones</span>
                            <strong>
                                {children.filter((c) => c.milestones?.length > 0).length}
                            </strong>
                        </div>
                    </div>
                </div>

                {/* TOOLBAR */}
                <div className="admin-toolbar">
                    <div className="admin-toolbar-left">
                        <div className="admin-search-box">
                            <FaSearch />
                            <input
                                type="text"
                                className="admin-input"
                                placeholder="Search by child name, parent, or condition..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* TABLE */}
                <div className="admin-table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Child Name</th>
                                <th>Age & Gender</th>
                                <th>Parent / Guardian</th>
                                <th>Conditions Recorded</th>
                                <th>Milestones</th>
                                <th>Registered</th>
                                <th>View</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center", padding: "40px" }}>
                                        Loading children records...
                                    </td>
                                </tr>
                            ) : filteredChildren.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center", padding: "40px" }}>
                                        No children records found.
                                    </td>
                                </tr>
                            ) : (
                                filteredChildren.map((c) => (
                                    <tr key={c._id}>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                <div style={{
                                                    width: "38px",
                                                    height: "38px",
                                                    borderRadius: "50%",
                                                    background: "#e0e7ff",
                                                    color: "#4f46e5",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    fontWeight: 700,
                                                    fontSize: "15px",
                                                    overflow: "hidden",
                                                    flexShrink: 0,
                                                    border: "2px solid #fff",
                                                    boxShadow: "0 2px 5px rgba(0,0,0,0.08)"
                                                }}>
                                                    {c.profileImage ? (
                                                        <img
                                                            src={getImageUrl(c.profileImage)}
                                                            alt={c.name}
                                                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                                            onError={(e) => {
                                                                e.target.style.display = "none";
                                                                e.target.parentElement.innerText = (c.name?.charAt(0) || "C").toUpperCase();
                                                            }}
                                                        />
                                                    ) : (
                                                        (c.name?.charAt(0) || "C").toUpperCase()
                                                    )}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 650, color: "#1e293b" }}>{c.name}</div>
                                                    {c.bloodGroup && (
                                                        <div style={{ fontSize: "11px", color: "#ef4444" }}>Blood: {c.bloodGroup}</div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            {c.age} years • <span style={{ textTransform: "capitalize" }}>{c.gender}</span>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 500 }}>{c.parent?.name || "Parent User"}</div>
                                            <div style={{ fontSize: "11px", color: "#64748b" }}>{c.parent?.phone || c.parent?.email}</div>
                                        </td>
                                        <td>
                                            {c.medicalHistory?.length > 0 ? (
                                                <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                                                    {c.medicalHistory.map((m, idx) => (
                                                        <span key={idx} className="badge-pill badge-warning" style={{ fontSize: "10px" }}>
                                                            {m.condition}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span style={{ color: "#94a3b8", fontSize: "12px" }}>None reported</span>
                                            )}
                                        </td>
                                        <td>
                                            <span className="badge-pill badge-info">
                                                {c.milestones?.length || 0} achieved
                                            </span>
                                        </td>
                                        <td style={{ fontSize: "12px", color: "#64748b" }}>
                                            {new Date(c.createdAt).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <button
                                                className="admin-btn admin-btn-secondary admin-btn-sm"
                                                onClick={() => setSelectedChild(c)}
                                            >
                                                <FaEye />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* MODAL */}
                {selectedChild && (
                    <div className="admin-modal-overlay" onClick={() => setSelectedChild(null)}>
                        <div className="admin-modal" style={{ maxWidth: "650px" }} onClick={(e) => e.stopPropagation()}>
                            <div className="admin-modal-header" style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                                <div style={{
                                    width: "52px",
                                    height: "52px",
                                    borderRadius: "50%",
                                    background: "#e0e7ff",
                                    color: "#4f46e5",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontWeight: 750,
                                    fontSize: "20px",
                                    overflow: "hidden",
                                    flexShrink: 0,
                                    border: "2px solid #c7d2fe",
                                    boxShadow: "0 2px 6px rgba(79,70,229,0.15)"
                                }}>
                                    {selectedChild.profileImage ? (
                                        <img
                                            src={getImageUrl(selectedChild.profileImage)}
                                            alt={selectedChild.name}
                                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                            onError={(e) => {
                                                e.target.style.display = "none";
                                                e.target.parentElement.innerText = (selectedChild.name?.charAt(0) || "C").toUpperCase();
                                            }}
                                        />
                                    ) : (
                                        (selectedChild.name?.charAt(0) || "C").toUpperCase()
                                    )}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h3 style={{ margin: 0, fontSize: "18px", color: "#0f172a" }}>Child Profile: {selectedChild.name}</h3>
                                    <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#64748b" }}>ID: {String(selectedChild._id).slice(-8).toUpperCase()}</p>
                                </div>
                                <button className="admin-modal-close" onClick={() => setSelectedChild(null)}>
                                    <FaTimes />
                                </button>
                            </div>
                            <div className="admin-modal-body">
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Child Name</label>
                                        <div style={{ fontWeight: 600 }}>{selectedChild.name}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Age & Gender</label>
                                        <div>{selectedChild.age} years old ({selectedChild.gender})</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Parent Name</label>
                                        <div>{selectedChild.parent?.name}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Contact Details</label>
                                        <div>{selectedChild.parent?.phone || selectedChild.parent?.email}</div>
                                    </div>
                                </div>

                                {selectedChild.medicalHistory?.length > 0 && (
                                    <div style={{ marginBottom: "16px", padding: "12px", background: "#fffbeb", borderRadius: "8px" }}>
                                        <strong style={{ display: "flex", alignItems: "center", gap: "6px", color: "#92400e" }}>
                                            <FaNotesMedical /> Medical & Developmental Conditions
                                        </strong>
                                        <ul style={{ margin: "8px 0 0 20px", padding: 0, fontSize: "13px" }}>
                                            {selectedChild.medicalHistory.map((m, idx) => (
                                                <li key={idx}>
                                                    <strong>{m.condition}</strong> {m.details ? `— ${m.details}` : ""}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {selectedChild.milestones?.length > 0 && (
                                    <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "8px" }}>
                                        <strong style={{ color: "#334155" }}>Achieved Milestones</strong>
                                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "8px" }}>
                                            {selectedChild.milestones.map((m, idx) => (
                                                <span key={idx} className="badge-pill badge-success">
                                                    ✓ {m.milestone}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="admin-modal-footer">
                                <button className="admin-btn admin-btn-secondary" onClick={() => setSelectedChild(null)}>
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

export default AdminChildren;
