import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaShoppingCart,
    FaSearch,
    FaEye,
    FaTimes,
    FaTruck,
    FaCheckCircle,
    FaClock,
    FaUserShield,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";
import adminService from "../../services/adminService";
import "./AdminDashboard.css";
import "./AdminCommon.css";

function AdminOrders() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [message, setMessage] = useState({ text: "", type: "" });

    const loadOrders = async () => {
        try {
            setLoading(true);
            const data = await adminService.getOrders({
                status: statusFilter,
                search,
            });
            setOrders(data.orders || []);
        } catch (err) {
            console.error("LOAD ORDERS ERROR:", err);
            setMessage({
                text: err.response?.data?.message || "Failed to load orders",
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
        loadOrders();
    }, [statusFilter]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        loadOrders();
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            await adminService.updateOrderStatus(orderId, newStatus);
            setMessage({
                text: `Order status updated to ${newStatus}.`,
                type: "success",
            });
            loadOrders();
            if (selectedOrder?._id === orderId) {
                setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
            }
        } catch (err) {
            setMessage({
                text: err.response?.data?.message || "Failed to update order status",
                type: "error",
            });
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "delivered":
                return "badge-success";
            case "shipped":
                return "badge-info";
            case "processing":
                return "badge-purple";
            case "cancelled":
                return "badge-danger";
            default:
                return "badge-warning";
        }
    };

    const counts = {
        total: orders.length,
        pending: orders.filter((o) => o.status === "pending").length,
        processing: orders.filter((o) => o.status === "processing").length,
        shipped: orders.filter((o) => o.status === "shipped").length,
        delivered: orders.filter((o) => o.status === "delivered").length,
    };

    return (
        <div className="admin-dashboard">
            <AdminSidebar />

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h1>Order Management</h1>
                        <p>Track customer orders, delivery statuses, and therapy product shipments.</p>
                    </div>

                    <div className="admin-header-right">
                        <div className="admin-profile">
                            <div className="admin-profile-icon">
                                <FaUserShield />
                            </div>
                            <div>
                                <strong>Administrator</strong>
                                <span>Fulfillment Desk</span>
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
                        <div className="stat-icon orders"><FaShoppingCart /></div>
                        <div className="stat-content">
                            <span>Total Orders</span>
                            <strong>{counts.total}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#fffbeb", color: "#d97706" }}><FaClock /></div>
                        <div className="stat-content">
                            <span>Pending</span>
                            <strong>{counts.pending}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#eff6ff", color: "#2563eb" }}><FaTruck /></div>
                        <div className="stat-content">
                            <span>Shipped</span>
                            <strong>{counts.shipped}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon active"><FaCheckCircle /></div>
                        <div className="stat-content">
                            <span>Delivered</span>
                            <strong>{counts.delivered}</strong>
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
                                placeholder="Search by Order ID, customer name or email..."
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
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                {/* ORDERS TABLE */}
                <div className="admin-table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Order Number</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Items</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Update Status</th>
                                <th>View</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: "center", padding: "40px" }}>
                                        Loading orders...
                                    </td>
                                </tr>
                            ) : orders.length === 0 ? (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: "center", padding: "40px" }}>
                                        No customer orders found.
                                    </td>
                                </tr>
                            ) : (
                                orders.map((o) => (
                                    <tr key={o._id}>
                                        <td style={{ fontWeight: 650, color: "#1e293b" }}>
                                            {o.orderNumber || o._id.slice(-8).toUpperCase()}
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 500 }}>{o.userId?.name || "Parent User"}</div>
                                            <div style={{ fontSize: "11px", color: "#64748b" }}>{o.userId?.email || o.shippingAddress?.email || "—"}</div>
                                        </td>
                                        <td style={{ fontSize: "12px", color: "#64748b" }}>
                                            {new Date(o.createdAt).toLocaleDateString()}
                                        </td>
                                        <td>{o.items?.length || 0} items</td>
                                        <td style={{ fontWeight: 650, color: "#10b981" }}>
                                            ₹{o.totalPrice || 0}
                                        </td>
                                        <td>
                                            <span className={`badge-pill ${getStatusBadge(o.status)}`}>
                                                {o.status}
                                            </span>
                                        </td>
                                        <td>
                                            <select
                                                className="admin-select"
                                                style={{ height: "32px", fontSize: "12px", padding: "0 8px" }}
                                                value={o.status}
                                                onChange={(e) => handleStatusUpdate(o._id, e.target.value)}
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="processing">Processing</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="delivered">Delivered</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        </td>
                                        <td>
                                            <button
                                                className="admin-btn admin-btn-secondary admin-btn-sm"
                                                onClick={() => setSelectedOrder(o)}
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

                {/* ORDER DETAIL MODAL */}
                {selectedOrder && (
                    <div className="admin-modal-overlay" onClick={() => setSelectedOrder(null)}>
                        <div className="admin-modal" style={{ maxWidth: "650px" }} onClick={(e) => e.stopPropagation()}>
                            <div className="admin-modal-header">
                                <h3>Order #{selectedOrder.orderNumber || selectedOrder._id.slice(-8).toUpperCase()}</h3>
                                <button className="admin-modal-close" onClick={() => setSelectedOrder(null)}>
                                    <FaTimes />
                                </button>
                            </div>
                            <div className="admin-modal-body">
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Customer</label>
                                        <div style={{ fontWeight: 600 }}>{selectedOrder.userId?.name || "Parent User"}</div>
                                        <div style={{ fontSize: "12px", color: "#64748b" }}>{selectedOrder.userId?.email}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Current Status</label>
                                        <div><span className={`badge-pill ${getStatusBadge(selectedOrder.status)}`}>{selectedOrder.status}</span></div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Payment Mode</label>
                                        <div>{selectedOrder.paymentMethod || "Online (Razorpay / Stripe)"}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Total Amount</label>
                                        <div style={{ fontWeight: 700, fontSize: "16px", color: "#10b981" }}>₹{selectedOrder.totalPrice}</div>
                                    </div>
                                </div>

                                {selectedOrder.shippingAddress && (
                                    <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "10px", marginBottom: "18px" }}>
                                        <strong style={{ display: "block", marginBottom: "4px" }}>Delivery Address:</strong>
                                        <div style={{ fontSize: "13px", color: "#475569" }}>
                                            {selectedOrder.shippingAddress.street || selectedOrder.shippingAddress.address},{" "}
                                            {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.pincode}
                                            <br />
                                            Phone: {selectedOrder.shippingAddress.phone || selectedOrder.userId?.phone || "—"}
                                        </div>
                                    </div>
                                )}

                                <label style={{ fontSize: "12px", fontWeight: 650, color: "#334155", display: "block", marginBottom: "8px" }}>
                                    Purchased Items ({selectedOrder.items?.length || 0})
                                </label>
                                <div style={{ border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
                                    {selectedOrder.items?.map((item, idx) => (
                                        <div
                                            key={idx}
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                padding: "10px 14px",
                                                borderBottom: idx < selectedOrder.items.length - 1 ? "1px solid #f1f5f9" : "none",
                                            }}
                                        >
                                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                {item.image && (
                                                    <img
                                                        src={item.image}
                                                        alt={item.name}
                                                        style={{ width: "36px", height: "36px", borderRadius: "6px", objectFit: "cover" }}
                                                    />
                                                )}
                                                <div>
                                                    <div style={{ fontWeight: 600, fontSize: "13px" }}>{item.name}</div>
                                                    <div style={{ fontSize: "11px", color: "#64748b" }}>Qty: {item.quantity} × ₹{item.price}</div>
                                                </div>
                                            </div>
                                            <div style={{ fontWeight: 600 }}>₹{item.price * item.quantity}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="admin-modal-footer">
                                <button className="admin-btn admin-btn-secondary" onClick={() => setSelectedOrder(null)}>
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

export default AdminOrders;
