import React, {
    useEffect,
    useState,
} from "react";

import {
    FaBoxOpen,
    FaTruck,
    FaCheckCircle,
    FaSpinner,
} from "react-icons/fa";

import {
    useNavigate,
} from "react-router-dom";

import api from "../../services/api";

import "./ParentOrders.css";

const ParentOrders = () => {
    const navigate =
        useNavigate();

    const [orders, setOrders] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const loadOrders =
        async () => {
            try {
                const response =
                    await api.get(
                        "/orders/my"
                    );

                setOrders(
                    response.data?.orders ||
                    []
                );
            } catch (error) {
                console.error(
                    "Orders loading error:",
                    error
                );
            } finally {
                setLoading(false);
            }
        };

    useEffect(() => {
        loadOrders();
    }, []);

    const statusLabel =
        (status) => {
            return status
                .charAt(0)
                .toUpperCase() +
                status.slice(1);
        };

    if (loading) {
        return (
            <div className="orders-status">
                <FaSpinner className="spin" />
                Loading your orders...
            </div>
        );
    }

    return (
        <div className="parent-orders">

            <div className="orders-heading">

                <div>
                    <span>
                        PURCHASE HISTORY
                    </span>

                    <h1>
                        My Orders
                    </h1>
                </div>

                <strong>
                    {orders.length}
                    {" "}
                    orders
                </strong>

            </div>

            {orders.length ===
                0 ? (
                <div className="orders-empty">

                    <FaBoxOpen />

                    <h2>
                        No Orders Yet
                    </h2>

                    <p>
                        Your completed purchases
                        will appear here.
                    </p>

                    <button
                        onClick={() =>
                            navigate(
                                "/parent-dashboard/shop"
                            )
                        }
                    >
                        Start Shopping
                    </button>

                </div>
            ) : (
                <div className="orders-list">

                    {orders.map(
                        (order) => (
                            <article
                                className="order-card"
                                key={
                                    order._id
                                }
                            >

                                <div className="order-top">

                                    <div>
                                        <span>
                                            ORDER
                                        </span>

                                        <h3>
                                            {
                                                order.orderNumber
                                            }
                                        </h3>

                                        <small>
                                            {new Date(
                                                order.createdAt
                                            ).toLocaleDateString(
                                                "en-IN"
                                            )}
                                        </small>
                                    </div>

                                    <div className="order-status">

                                        <FaTruck />

                                        {
                                            statusLabel(
                                                order.status
                                            )
                                        }

                                    </div>

                                </div>

                                <div className="order-products">

                                    {order.items
                                        .slice(
                                            0,
                                            3
                                        )
                                        .map(
                                            (
                                                item
                                            ) => (
                                                <div
                                                    key={
                                                        item.productId
                                                    }
                                                >

                                                    <img
                                                        src={
                                                            item.image ||
                                                            "https://images.unsplash.com/photo-1607453998774-d533f65dac99?auto=format&fit=crop&w=200&q=80"
                                                        }
                                                        alt={
                                                            item.name
                                                        }
                                                    />

                                                    <div>
                                                        <strong>
                                                            {
                                                                item.name
                                                            }
                                                        </strong>

                                                        <small>
                                                            Qty:{" "}
                                                            {
                                                                item.quantity
                                                            }
                                                        </small>
                                                    </div>

                                                </div>
                                            )
                                        )}

                                </div>

                                <div className="order-bottom">

                                    <div>
                                        <span>
                                            Total
                                        </span>

                                        <strong>
                                            ₹
                                            {Number(
                                                order.total
                                            ).toLocaleString(
                                                "en-IN"
                                            )}
                                        </strong>
                                    </div>

                                    <div className="order-actions">

                                        <button
                                            onClick={() =>
                                                navigate(
                                                    `/parent-dashboard/orders/${order._id}`
                                                )
                                            }
                                        >
                                            Track Order
                                        </button>

                                    </div>

                                </div>

                            </article>
                        )
                    )}

                </div>
            )}

        </div>
    );
};

export default ParentOrders;