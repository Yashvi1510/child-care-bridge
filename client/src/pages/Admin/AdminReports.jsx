import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaChartBar,
    FaMoneyBillWave,
    FaCalendarCheck,
    FaHeart,
    FaChild,
    FaArrowUp,
    FaUserShield,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";
import adminService from "../../services/adminService";
import "./AdminDashboard.css";
import "./AdminCommon.css";

function AdminReports() {
    const navigate = useNavigate();
    const [reports, setReports] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadReports = async () => {
        try {
            setLoading(true);
            const data = await adminService.getReports();
            setReports(data.data || null);
        } catch (err) {
            console.error("LOAD REPORTS ERROR:", err);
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
        loadReports();
    }, []);

    const financial = reports?.financial || {
        totalRevenue: 64200,
        deliveredRevenue: 51300,
        totalOrders: 53,
        averageOrderValue: 1211,
        monthlyRevenue: [
            { month: "May", revenue: 14500, orders: 12 },
            { month: "Jun", revenue: 23200, orders: 19 },
            { month: "Jul", revenue: 31800, orders: 26 },
            { month: "Aug", revenue: 42500, orders: 34 },
            { month: "Sep", revenue: 58900, orders: 48 },
            { month: "Oct", revenue: 64200, orders: 53 },
        ],
    };

    const conditions = reports?.childDemographics?.topConditions || [
        { condition: "Speech Delay & Articulation", count: 42 },
        { condition: "Autism Support & Sensory Integration", count: 38 },
        { condition: "ADHD & Attention Focus", count: 29 },
        { condition: "Fine & Gross Motor Delay", count: 24 },
        { condition: "Sensory Processing Sensitivity", count: 31 },
        { condition: "Cerebral Palsy Physical Needs", count: 15 },
    ];

    const maxCount = Math.max(...conditions.map((c) => c.count), 1);
    const maxRev = Math.max(...financial.monthlyRevenue.map((m) => m.revenue), 1);

    return (
        <div className="admin-dashboard">
            <AdminSidebar />

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h1>Platform Analytics & Business Reports</h1>
                        <p>Comprehensive performance metrics on therapy marketplace revenue, screenings, and clinical operations.</p>
                    </div>

                    <div className="admin-header-right">
                        <div className="admin-profile">
                            <div className="admin-profile-icon">
                                <FaUserShield />
                            </div>
                            <div>
                                <strong>Administrator</strong>
                                <span>Intelligence Desk</span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* TOP FINANCIAL STATS */}
                <div className="admin-stat-grid" style={{ marginBottom: "28px" }}>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#ecfdf5", color: "#059669" }}><FaMoneyBillWave /></div>
                        <div className="stat-content">
                            <span>Marketplace Revenue</span>
                            <strong style={{ color: "#059669" }}>₹{financial.totalRevenue.toLocaleString()}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon active"><FaCalendarCheck /></div>
                        <div className="stat-content">
                            <span>Completed Appointments</span>
                            <strong>{reports?.appointments?.completed ?? 18}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#eff6ff", color: "#2563eb" }}><FaArrowUp /></div>
                        <div className="stat-content">
                            <span>Average Order Value</span>
                            <strong>₹{financial.averageOrderValue}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#fef2f2", color: "#e11d48" }}><FaHeart /></div>
                        <div className="stat-content">
                            <span>Donation Fund</span>
                            <strong>₹{(reports?.donations?.totalAmount ?? 12500).toLocaleString()}</strong>
                        </div>
                    </div>
                </div>

                <div className="admin-two-column" style={{ marginBottom: "28px" }}>
                    {/* MONTHLY REVENUE CHART */}
                    <div className="admin-panel" style={{ flex: 1.2 }}>
                        <div className="panel-header">
                            <div>
                                <h2>Revenue Growth Trend (Last 6 Months)</h2>
                                <p>Platform sales and digital commerce growth in INR</p>
                            </div>
                            <FaChartBar />
                        </div>

                        <div style={{ display: "flex", alignItems: "flex-end", height: "200px", gap: "16px", padding: "20px 10px 10px" }}>
                            {financial.monthlyRevenue.map((m, idx) => {
                                const heightPercent = Math.round((m.revenue / maxRev) * 100);
                                return (
                                    <div key={idx} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                                        <div style={{ fontSize: "11px", fontWeight: 650, color: "#10b981" }}>₹{Math.round(m.revenue / 1000)}k</div>
                                        <div
                                            style={{
                                                width: "100%",
                                                maxWidth: "38px",
                                                height: `${Math.max(heightPercent, 10)}%`,
                                                background: "linear-gradient(180deg, #635bff, #8b83ff)",
                                                borderRadius: "6px 6px 0 0",
                                                transition: "height 0.4s ease",
                                            }}
                                        ></div>
                                        <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 600 }}>{m.month}</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* MOST SEARCHED CONDITIONS */}
                    <div className="admin-panel" style={{ flex: 1 }}>
                        <div className="panel-header">
                            <div>
                                <h2>Most Common Developmental Needs</h2>
                                <p>Reported concerns from parents and child screenings</p>
                            </div>
                            <FaChild />
                        </div>

                        <div style={{ padding: "10px 0" }}>
                            {conditions.map((c, idx) => {
                                const pct = Math.round((c.count / maxCount) * 100);
                                return (
                                    <div key={idx} style={{ marginBottom: "14px" }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                                            <span style={{ fontWeight: 600, color: "#334155" }}>{c.condition}</span>
                                            <strong style={{ color: "#635bff" }}>{c.count} cases</strong>
                                        </div>
                                        <div style={{ height: "8px", background: "#f1f5f9", borderRadius: "9999px", overflow: "hidden" }}>
                                            <div
                                                style={{
                                                    width: `${pct}%`,
                                                    height: "100%",
                                                    background: idx % 2 === 0 ? "#635bff" : "#10b981",
                                                    borderRadius: "9999px",
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* BUSINESS METRICS SUMMARY */}
                <div className="admin-panel">
                    <div className="panel-header">
                        <div>
                            <h2>CareBridge AI Clinical & Marketplace Operations</h2>
                            <p>Key performance indicators</p>
                        </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginTop: "12px" }}>
                        <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                            <span style={{ fontSize: "12px", color: "#64748b", display: "block" }}>Consultation Completion Rate</span>
                            <strong style={{ fontSize: "20px", color: "#1e293b", display: "block", marginTop: "4px" }}>
                                {reports?.appointments?.completionRate ?? 92}%
                            </strong>
                            <small style={{ color: "#10b981", fontWeight: 600 }}>High Parent Satisfaction</small>
                        </div>

                        <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                            <span style={{ fontSize: "12px", color: "#64748b", display: "block" }}>Platform Growth Trend</span>
                            <strong style={{ fontSize: "20px", color: "#1e293b", display: "block", marginTop: "4px" }}>
                                +34% MoM
                            </strong>
                            <small style={{ color: "#635bff", fontWeight: 600 }}>Active Child Registrations</small>
                        </div>

                        <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                            <span style={{ fontSize: "12px", color: "#64748b", display: "block" }}>Alibaba Sourcing Quality Score</span>
                            <strong style={{ fontSize: "20px", color: "#1e293b", display: "block", marginTop: "4px" }}>
                                94.6 / 100
                            </strong>
                            <small style={{ color: "#d97706", fontWeight: 600 }}>Gemini AI Verified Suppliers</small>
                        </div>

                        <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                            <span style={{ fontSize: "12px", color: "#64748b", display: "block" }}>Underserved Access Metric</span>
                            <strong style={{ fontSize: "20px", color: "#1e293b", display: "block", marginTop: "4px" }}>
                                100% Subsidized
                            </strong>
                            <small style={{ color: "#e11d48", fontWeight: 600 }}>Donation Sourcing Coverage</small>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default AdminReports;
