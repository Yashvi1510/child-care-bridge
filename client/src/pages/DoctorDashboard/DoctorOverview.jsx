import React from "react";
import { Link } from "react-router-dom";
import {
    FaCalendarAlt,
    FaCalendarCheck,
    FaClock,
    FaChild,
    FaUserCheck,
    FaStar,
    FaExclamationTriangle,
    FaArrowRight,
    FaHourglassHalf,
    FaCheckCircle,
    FaStethoscope,
    FaFileAlt,
    FaVideo,
    FaHospital,
} from "react-icons/fa";

const DoctorOverview = ({ stats, doctor, user, onNavigateTab }) => {
    const verificationStatus = stats?.verificationStatus || user?.verificationStatus || "pending";
    const isApproved = stats?.isApproved || doctor?.isApproved;
    const rejectionReason = stats?.rejectionReason || user?.verificationReason;

    return (
        <div className="doctor-overview-content">
            {/* Verification Alert Banner */}
            {verificationStatus === "rejected" && (
                <div className="doctor-alert-banner alert-danger">
                    <div className="alert-icon-box">
                        <FaExclamationTriangle />
                    </div>
                    <div className="alert-body">
                        <h3>Action Required: Verification Review Rejected</h3>
                        <p>
                            {rejectionReason ||
                                "The administrative team was unable to verify your submitted medical credentials. Please check the feedback and upload revised documentation."}
                        </p>
                        <Link to="/doctor-dashboard/verification" className="alert-btn">
                            Update & Resubmit Proof Documents ➔
                        </Link>
                    </div>
                </div>
            )}

            {verificationStatus === "pending" && !stats?.hasProofSubmitted && (
                <div className="doctor-alert-banner alert-warning">
                    <div className="alert-icon-box">
                        <FaHourglassHalf />
                    </div>
                    <div className="alert-body">
                        <h3>Mandatory Verification Required</h3>
                        <p>
                            To offer consultation appointments and access child development records, you must submit your Medical Council Registration Certificate.
                        </p>
                        <Link to="/doctor-dashboard/verification" className="alert-btn">
                            Submit Professional Proof Now ➔
                        </Link>
                    </div>
                </div>
            )}

            {verificationStatus === "pending" && stats?.hasProofSubmitted && (
                <div className="doctor-alert-banner alert-info">
                    <div className="alert-icon-box">
                        <FaHourglassHalf />
                    </div>
                    <div className="alert-body">
                        <h3>Credentials Under Administrative Review</h3>
                        <p>
                            Your professional proof has been submitted and is currently being verified by our clinical administration team. You will be notified once approved.
                        </p>
                        <Link to="/doctor-dashboard/verification" className="alert-btn">
                            View Submission Details ➔
                        </Link>
                    </div>
                </div>
            )}

            {verificationStatus === "verified" && isApproved && (
                <div className="doctor-alert-banner alert-success">
                    <div className="alert-icon-box">
                        <FaCheckCircle />
                    </div>
                    <div className="alert-body">
                        <h3>Verified Medical Practitioner</h3>
                        <p>
                            Your credentials have been verified by the CareBridge administration. You are authorized to provide child development consultations.
                        </p>
                    </div>
                </div>
            )}

            {/* Stat Cards Grid */}
            <section className="doctor-stats-grid">
                <div className="doctor-stat-card card-primary">
                    <div className="stat-card-icon">
                        <FaCalendarAlt />
                    </div>
                    <div className="stat-card-info">
                        <span>Today's Consultations</span>
                        <strong>{stats?.todayAppointments ?? 0}</strong>
                        <small>Scheduled for today</small>
                    </div>
                </div>

                <div className="doctor-stat-card card-info">
                    <div className="stat-card-icon">
                        <FaClock />
                    </div>
                    <div className="stat-card-info">
                        <span>Upcoming</span>
                        <strong>{stats?.upcomingAppointments ?? 0}</strong>
                        <small>Confirmed upcoming</small>
                    </div>
                </div>

                <div className="doctor-stat-card card-success">
                    <div className="stat-card-icon">
                        <FaCalendarCheck />
                    </div>
                    <div className="stat-card-info">
                        <span>Completed</span>
                        <strong>{stats?.completedAppointments ?? 0}</strong>
                        <small>Total consultations</small>
                    </div>
                </div>

                <div className="doctor-stat-card card-purple">
                    <div className="stat-card-icon">
                        <FaChild />
                    </div>
                    <div className="stat-card-info">
                        <span>Patients / Children</span>
                        <strong>{stats?.totalPatients ?? 0}</strong>
                        <small>Under your care</small>
                    </div>
                </div>

                <div className="doctor-stat-card card-amber">
                    <div className="stat-card-icon">
                        <FaStar />
                    </div>
                    <div className="stat-card-info">
                        <span>Rating & Feedback</span>
                        <strong>{stats?.rating ? Number(stats.rating).toFixed(1) : "5.0"} ★</strong>
                        <small>{stats?.totalReviews ?? 0} parent reviews</small>
                    </div>
                </div>

                <div className="doctor-stat-card card-teal">
                    <div className="stat-card-icon">
                        <FaFileAlt />
                    </div>
                    <div className="stat-card-info">
                        <span>Profile Completion</span>
                        <strong>{stats?.profileCompletion ?? 80}%</strong>
                        <small>Clinical details</small>
                    </div>
                </div>
            </section>

            {/* Main Sections Grid */}
            <div className="doctor-overview-grid">
                {/* Recent / Today Appointments */}
                <div className="doctor-panel">
                    <div className="panel-header">
                        <div>
                            <h2>Recent Appointments</h2>
                            <p>Recent consultations and incoming parent bookings</p>
                        </div>
                        <Link to="/doctor-dashboard/appointments" className="panel-header-link">
                            View All Appointments <FaArrowRight />
                        </Link>
                    </div>

                    {!stats?.recentAppointments || stats.recentAppointments.length === 0 ? (
                        <div className="doctor-empty-state">
                            <FaCalendarAlt />
                            <h4>No appointments scheduled yet</h4>
                            <p>When parents book consultations with you, they will appear here.</p>
                            <Link to="/doctor-dashboard/schedule" className="btn-secondary-sm">
                                Configure Available Time Slots
                            </Link>
                        </div>
                    ) : (
                        <div className="overview-appointments-list">
                            {stats.recentAppointments.map((apt) => (
                                <div key={apt._id} className="overview-apt-item">
                                    <div className="apt-item-avatar">
                                        <FaChild />
                                    </div>
                                    <div className="apt-item-details">
                                        <h4>{apt.child?.name || "Child Patient"}</h4>
                                        <p>
                                            Parent: {apt.parent?.name || "Guardian"} • {apt.parent?.phone || "No phone"}
                                        </p>
                                        <div className="apt-item-tags">
                                            <span className="tag-date">
                                                {new Date(apt.appointmentDate).toLocaleDateString("en-IN", {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                })}
                                            </span>
                                            <span className="tag-time">{apt.startTime} - {apt.endTime}</span>
                                            <span className="tag-mode">
                                                {apt.consultationMode === "Online" ? <><FaVideo /> Online</> : <><FaHospital /> In-Clinic</>}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="apt-item-status">
                                        <span className={`status-pill pill-${apt.status?.toLowerCase()}`}>
                                            {apt.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Doctor Clinical Profile Summary & Quick Actions */}
                <div className="doctor-panel">
                    <div className="panel-header">
                        <div>
                            <h2>Clinical Profile Summary</h2>
                            <p>Information visible to parents and clinic staff</p>
                        </div>
                        <Link to="/doctor-dashboard/profile" className="panel-header-link">
                            Edit Profile <FaArrowRight />
                        </Link>
                    </div>

                    <div className="overview-profile-box">
                        <div className="overview-profile-header">
                            <div className="doctor-avatar-circle">
                                {doctor?.profileImage ? (
                                    <img src={doctor.profileImage} alt={doctor.name} />
                                ) : (
                                    <FaStethoscope />
                                )}
                            </div>
                            <div>
                                <h3>Dr. {doctor?.name || user?.name}</h3>
                                <span>{doctor?.specialization || "Pediatrician"}</span>
                                <small>{doctor?.qualification || "MBBS, MD Pediatrics"}</small>
                            </div>
                        </div>

                        <div className="overview-profile-metrics">
                            <div className="metric-row">
                                <span>Experience:</span>
                                <strong>{doctor?.experience || 0} years</strong>
                            </div>
                            <div className="metric-row">
                                <span>Consultation Fee:</span>
                                <strong className="text-success">₹{doctor?.consultationFee || 0}</strong>
                            </div>
                            <div className="metric-row">
                                <span>Hospital / Clinic:</span>
                                <strong>{doctor?.hospital || doctor?.clinic || "CareBridge Affiliated Clinic"}</strong>
                            </div>
                            <div className="metric-row">
                                <span>Languages:</span>
                                <strong>{doctor?.languages?.join(", ") || "English, Hindi"}</strong>
                            </div>
                            <div className="metric-row">
                                <span>Verification Status:</span>
                                <strong className={`status-text-${verificationStatus}`}>
                                    {verificationStatus.toUpperCase()}
                                </strong>
                            </div>
                        </div>

                        <div className="overview-quick-actions">
                            <h4>Quick Actions</h4>
                            <div className="actions-grid">
                                <Link to="/doctor-dashboard/verification" className="quick-action-btn">
                                    <FaUserCheck />
                                    <span>Verify Proof</span>
                                </Link>
                                <Link to="/doctor-dashboard/schedule" className="quick-action-btn">
                                    <FaClock />
                                    <span>Set Hours</span>
                                </Link>
                                <Link to="/doctor-dashboard/appointments" className="quick-action-btn">
                                    <FaCalendarAlt />
                                    <span>Manage Bookings</span>
                                </Link>
                                <Link to="/doctor-dashboard/patients" className="quick-action-btn">
                                    <FaChild />
                                    <span>Patient Records</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorOverview;
