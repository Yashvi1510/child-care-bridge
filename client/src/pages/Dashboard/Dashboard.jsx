
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    FaChild,
    FaCalendarAlt,
    FaShoppingBag,
    FaBrain,
    FaUserMd,
    FaArrowRight,
    FaSignOutAlt,
} from "react-icons/fa";

import api from "../../services/api";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";

import "./Dashboard.css";

const Dashboard = () => {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [children, setChildren] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [orders, setOrders] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        try {
            const storedUser =
                localStorage.getItem("ccb_user");

            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }

            const [childrenResponse, appointmentResponse, orderResponse] =
                await Promise.all([
                    api.get("/children"),
                    api.get("/appointments/my"),
                    api.get("/orders/my"),
                ]);

            if (childrenResponse.data.success) {
                setChildren(
                    childrenResponse.data.children || []
                );
            }

            if (appointmentResponse.data.success) {
                setAppointments(
                    appointmentResponse.data.appointments || []
                );
            }

            if (orderResponse.data.success) {
                setOrders(
                    orderResponse.data.orders || []
                );
            }
        } catch (error) {
            console.error(error);

            if (error.response?.status === 401) {
                localStorage.removeItem("ccb_token");
                localStorage.removeItem("ccb_user");
                navigate("/login");
                return;
            }

            setError(
                error.response?.data?.message ||
                "Unable to load dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("ccb_token");
        localStorage.removeItem("ccb_user");

        navigate("/login");
    };

    if (loading) {
        return (
            <>
                <Navbar />

                <div className="dashboard-loading">
                    Loading dashboard...
                </div>

                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />

            <main className="dashboard-page">

                <section className="dashboard-hero">

                    <div>
                        <span className="dashboard-label">
                            PARENT DASHBOARD
                        </span>

                        <h1>
                            Welcome back,
                            {" "}
                            {user?.name || "Parent"} 👋
                        </h1>

                        <p>
                            Manage your children's profiles,
                            appointments, orders and
                            development journey.
                        </p>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        <FaSignOutAlt />
                        Logout
                    </button>

                </section>

                {error && (
                    <div className="dashboard-error">
                        {error}
                    </div>
                )}

                <section className="dashboard-stats">

                    <div className="dashboard-stat-card">
                        <FaChild />

                        <div>
                            <span>Children</span>
                            <strong>
                                {children.length}
                            </strong>
                        </div>
                    </div>

                    <div className="dashboard-stat-card">
                        <FaCalendarAlt />

                        <div>
                            <span>Appointments</span>
                            <strong>
                                {appointments.length}
                            </strong>
                        </div>
                    </div>

                    <div className="dashboard-stat-card">
                        <FaShoppingBag />

                        <div>
                            <span>Orders</span>
                            <strong>
                                {orders.length}
                            </strong>
                        </div>
                    </div>

                    <div className="dashboard-stat-card">
                        <FaBrain />

                        <div>
                            <span>AI Screenings</span>
                            <strong>0</strong>
                        </div>
                    </div>

                </section>

                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <span>MY CHILDREN</span>
                            <h2>Child Profiles</h2>
                        </div>

                        <Link to="/children/new">
                            Add Child
                            <FaArrowRight />
                        </Link>
                    </div>

                    {children.length === 0 ? (

                        <div className="empty-dashboard">
                            <FaChild />

                            <h3>
                                No child profile yet
                            </h3>

                            <p>
                                Create your child's profile
                                to start tracking their
                                development.
                            </p>

                            <Link
                                to="/children/new"
                                className="dashboard-primary-button"
                            >
                                Create Child Profile
                            </Link>
                        </div>

                    ) : (

                        <div className="children-grid">

                            {children.map((child) => (
                                <Link
                                    key={child._id}
                                    to={`/children/${child._id}`}
                                    className="child-dashboard-card"
                                >
                                    <div className="child-avatar">
                                        <FaChild />
                                    </div>

                                    <div>
                                        <h3>
                                            {child.name}
                                        </h3>

                                        <p>
                                            {child.gender || "Not specified"}
                                        </p>
                                    </div>

                                    <FaArrowRight />
                                </Link>
                            ))}

                        </div>

                    )}

                </section>

                <section className="dashboard-quick-actions">

                    <div className="quick-action">
                        <FaShoppingBag />

                        <div>
                            <h3>
                                Therapy Products
                            </h3>

                            <p>
                                Explore products for
                                development and therapy.
                            </p>
                        </div>

                        <Link to="/products">
                            Explore
                        </Link>
                    </div>

                    <div className="quick-action">
                        <FaUserMd />

                        <div>
                            <h3>
                                Find a Professional
                            </h3>

                            <p>
                                Connect with therapists
                                and doctors.
                            </p>
                        </div>

                        <Link to="/therapists">
                            Find
                        </Link>
                    </div>

                    <div className="quick-action">
                        <FaBrain />

                        <div>
                            <h3>
                                AI Screening
                            </h3>

                            <p>
                                Get educational developmental
                                guidance.
                            </p>
                        </div>

                        <Link to="/screening/new">
                            Start
                        </Link>
                    </div>

                </section>

            </main>

            <Footer />
        </>
    );
};

export default Dashboard;

