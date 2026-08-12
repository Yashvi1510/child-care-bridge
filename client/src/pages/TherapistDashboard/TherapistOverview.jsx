import React from "react";
import { Link } from "react-router-dom";
import {
    FaCalendarCheck,
    FaHourglassHalf,
    FaChild,
    FaClipboardList,
    FaCheckCircle,
    FaClock,
    FaArrowRight,
    FaExclamationTriangle,
    FaPlus,
    FaNotesMedical,
    FaBoxOpen,
    FaUserCheck,
    FaVideo,
    FaMapMarkerAlt,
} from "react-icons/fa";

const TherapistOverview = ({ stats, therapist, user, onNavigateTab }) => {
    const verificationStatus = stats?.verificationStatus || user?.verificationStatus || "pending";
    const rejectionReason = stats?.rejectionReason || user?.rejectionReason || "";

    return (
        <div className="therapist-overview-container">
            {/* Status Alert Banner */}
            {verificationStatus !== "verified" && (
                <div
                    className={`verification-alert-banner ${
                        verificationStatus === "rejected" ? "alert-danger" : "alert-warning"
                    }`}
                >
                    <div className="alert-content">
                        <FaExclamationTriangle className="alert-icon" />
                        <div>
                            <h4>
                                {verificationStatus === "rejected"
                                    ? "Verification Action Needed"
                                    : "Administrative Verification Pending"}
                            </h4>
                            <p>
                                {verificationStatus === "rejected"
                                    ? rejectionReason
                                        ? `Reason: ${rejectionReason}. Please re-submit your certificate.`
                                        : "Your credentials were not verified. Please update your license details and certificate."
                                    : "Your professional qualifications and certificate are being reviewed by CareBridge admins. Once approved, parents can book therapy sessions."}
                            </p>
                        </div>
                    </div>
                    <button
                        className="btn-alert-action"
                        onClick={() => onNavigateTab("/therapist-dashboard/verification")}
                    >
                        {verificationStatus === "rejected" ? "Update Credentials" : "View Submission"}
                    </button>
                </div>
            )}

            {/* Quick Metrics Grid */}
            <div className="metrics-grid">
                <div className="metric-card card-purple">
                    <div className="metric-header">
                        <span className="metric-title">Pending Requests</span>
                        <span className="metric-icon"><FaHourglassHalf /></span>
                    </div>
                    <div className="metric-value">{stats?.pendingAppointments || stats?.pendingRequests || 0}</div>
                    <div className="metric-footer">
                        <span>Awaiting therapist review</span>
                    </div>
                </div>

                <div className="metric-card card-blue">
                    <div className="metric-header">
                        <span className="metric-title">Confirmed Sessions</span>
                        <span className="metric-icon"><FaCalendarCheck /></span>
                    </div>
                    <div className="metric-value">{stats?.confirmedAppointments || 0}</div>
                    <div className="metric-footer">
                        <span>Scheduled therapy sessions</span>
                    </div>
                </div>

                <div className="metric-card card-emerald">
                    <div className="metric-header">
                        <span className="metric-title">Active Clients</span>
                        <span className="metric-icon"><FaChild /></span>
                    </div>
                    <div className="metric-value">{stats?.totalChildren || 0}</div>
                    <div className="metric-footer">
                        <span>Children in therapy care</span>
                    </div>
                </div>

                <div className="metric-card card-amber">
                    <div className="metric-header">
                        <span className="metric-title">Therapy Plans</span>
                        <span className="metric-icon"><FaClipboardList /></span>
                    </div>
                    <div className="metric-value">{stats?.activeTherapyPlans || 0}</div>
                    <div className="metric-footer">
                        <span>Active clinical roadmaps</span>
                    </div>
                </div>

                <div className="metric-card card-rose">
                    <div className="metric-header">
                        <span className="metric-title">Completed Sessions</span>
                        <span className="metric-icon"><FaCheckCircle /></span>
                    </div>
                    <div className="metric-value">{stats?.completedAppointments || 0}</div>
                    <div className="metric-footer">
                        <span>Sessions delivered</span>
                    </div>
                </div>
            </div>

            {/* Quick Action Shortcuts */}
            <div className="therapist-card quick-actions-card">
                <h3>Clinical Quick Actions</h3>
                <div className="quick-actions-bar">
                    <button
                        className="btn-quick-action"
                        onClick={() => onNavigateTab("/therapist-dashboard/therapy-plans")}
                    >
                        <FaPlus /> New Therapy Plan
                    </button>
                    <button
                        className="btn-quick-action"
                        onClick={() => onNavigateTab("/therapist-dashboard/sessions")}
                    >
                        <FaNotesMedical /> Record Session Notes
                    </button>
                    <button
                        className="btn-quick-action"
                        onClick={() => onNavigateTab("/therapist-dashboard/products")}
                    >
                        <FaBoxOpen /> Recommend Products
                    </button>
                    <button
                        className="btn-quick-action"
                        onClick={() => onNavigateTab("/therapist-dashboard/schedule")}
                    >
                        <FaClock /> Adjust Hours & Modes
                    </button>
                </div>
            </div>

            {/* Two Column Layout: Today's Appointments & Recent Requests */}
            <div className="overview-two-col">
                {/* Column 1: Today's Sessions */}
                <div className="therapist-card">
                    <div className="card-header">
                        <div className="card-title-group">
                            <FaClock className="card-title-icon" />
                            <div>
                                <h3>Today's Therapy Schedule</h3>
                                <p>Scheduled consultations and therapy sessions for today.</p>
                            </div>
                        </div>
                        <Link to="/therapist-dashboard/appointments" className="link-view-all">
                            View All <FaArrowRight />
                        </Link>
                    </div>

                    <div className="card-body">
                        {(!stats?.todayAppointments || stats.todayAppointments.length === 0) ? (
                            <div className="empty-state-mini">
                                <FaCalendarCheck className="empty-icon" />
                                <p>No therapy sessions scheduled for today.</p>
                                <small>Review pending requests or manage your weekly schedule.</small>
                            </div>
                        ) : (
                            <div className="session-list">
                                {stats.todayAppointments.map((apt) => (
                                    <div key={apt._id} className="session-item-card">
                                        <div className="session-time-badge">
                                            <FaClock />
                                            <span>{apt.startTime}</span>
                                        </div>
                                        <div className="session-details">
                                            <strong>{apt.child?.name || "Child Client"}</strong>
                                            <span>Parent: {apt.parent?.name || "Guardian"}</span>
                                            <span className="session-mode-badge">
                                                {apt.consultationMode === "Online" ? (
                                                    <><FaVideo /> Online Session</>
                                                ) : (
                                                    <><FaMapMarkerAlt /> In-Person / Clinic</>
                                                )}
                                            </span>
                                        </div>
                                        <div className="session-actions">
                                            <span className={`status-badge badge-${apt.status?.toLowerCase()}`}>
                                                {apt.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Column 2: Recent Activity / Requests */}
                <div className="therapist-card">
                    <div className="card-header">
                        <div className="card-title-group">
                            <FaChild className="card-title-icon" />
                            <div>
                                <h3>Recent Appointments & Requests</h3>
                                <p>Latest therapy bookings from parents.</p>
                            </div>
                        </div>
                        <Link to="/therapist-dashboard/appointments" className="link-view-all">
                            View All <FaArrowRight />
                        </Link>
                    </div>

                    <div className="card-body">
                        {(!stats?.recentAppointments || stats.recentAppointments.length === 0) ? (
                            <div className="empty-state-mini">
                                <FaHourglassHalf className="empty-icon" />
                                <p>No recent appointment bookings found.</p>
                            </div>
                        ) : (
                            <div className="session-list">
                                {stats.recentAppointments.slice(0, 4).map((item) => (
                                    <div key={item._id} className="session-item-card">
                                        <div className="session-details">
                                            <strong>{item.child?.name || "Child Client"}</strong>
                                            <span>
                                                {item.appointmentDate
                                                    ? new Date(item.appointmentDate).toLocaleDateString()
                                                    : "Date pending"}{" "}
                                                at {item.startTime || "TBD"}
                                            </span>
                                            <small>{item.reason || "General developmental therapy"}</small>
                                        </div>
                                        <div className="session-actions">
                                            <span className={`status-badge badge-${item.status?.toLowerCase()}`}>
                                                {item.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TherapistOverview;
