import React, {
    useEffect,
    useState,
} from "react";

import {
    FaCheckCircle,
    FaBox,
    FaTruck,
    FaHome,
    FaSpinner,
} from "react-icons/fa";

import {
    useParams,
} from "react-router-dom";

import api from "../../services/api";
import BackButton from "../../components/BackButton/BackButton";

import "./ParentOrderDetails.css";

const statuses = [
    {
        id: "placed",
        label: "Order Placed",
        icon: FaCheckCircle,
    },

    {
        id: "confirmed",
        label: "Confirmed",
        icon: FaCheckCircle,
    },

    {
        id: "packed",
        label: "Packed",
        icon: FaBox,
    },

    {
        id: "shipped",
        label: "Shipped",
        icon: FaTruck,
    },

    {
        id: "delivered",
        label: "Delivered",
        icon: FaHome,
    },
];

const ParentOrderDetails = () => {
    const {
        id,
    } = useParams();

    const [order, setOrder] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    useEffect(() => {
        const loadOrder =
            async () => {
                try {
                    const response =
                        await api.get(
                            `/orders/${id}`
                        );

                    setOrder(
                        response.data?.order
                    );
                } catch (error) {
                    console.error(
                        error
                    );
                } finally {
                    setLoading(false);
                }
            };

        loadOrder();
    }, [id]);

    if (loading) {
        return (
            <div className="order-details-status">
                <FaSpinner className="spin" />
                Loading order...
            </div>
        );
    }

    if (!order) {
        return (
            <div className="order-details-status">
                Order not found.
            </div>
        );
    }

    const currentIndex =
        statuses.findIndex(
            (item) =>
                item.id ===
                order.status
        );

    return (
        <div className="parent-order-details">

            <div style={{ marginBottom: "16px" }}>
                <BackButton fallbackPath="/parent-dashboard/orders" label="Back to Orders" />
            </div>

            <div className="order-details-header">

                <div>
                    <span>
                        ORDER TRACKING
                    </span>

                    <h1>
                        {
                            order.orderNumber
                        }
                    </h1>

                    <p>
                        {new Date(
                            order.createdAt
                        ).toLocaleString(
                            "en-IN"
                        )}
                    </p>
                </div>

                <strong>
                    {order.status}
                </strong>

            </div>

            {/* TRACKER */}

            <section className="order-tracker">

                {statuses.map(
                    (
                        item,
                        index
                    ) => {
                        const Icon =
                            item.icon;

                        const completed =
                            index <=
                            currentIndex;

                        return (
                            <div
                                className={
                                    completed
                                        ? "tracker-step completed"
                                        : "tracker-step"
                                }
                                key={
                                    item.id
                                }
                            >

                                <div className="tracker-icon">
                                    <Icon />
                                </div>

                                <span>
                                    {
                                        item.label
                                    }
                                </span>

                                {index <
                                    statuses.length -
                                        1 && (
                                    <div className="tracker-line" />
                                )}

                            </div>
                        );
                    }
                )}

            </section>

            {/* PRODUCTS */}

            <section className="details-card">

                <h2>
                    Order Items
                </h2>

                {order.items.map(
                    (item) => (
                        <div
                            className="detail-product"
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

                                <p>
                                    Qty:{" "}
                                    {
                                        item.quantity
                                    }
                                </p>
                            </div>

                            <strong>
                                ₹
                                {(
                                    item.price *
                                    item.quantity
                                ).toLocaleString(
                                    "en-IN"
                                )}
                            </strong>

                        </div>
                    )
                )}

            </section>

            {/* PAYMENT */}

            <section className="details-card">

                <h2>
                    Payment & Invoice
                </h2>

                <div className="detail-row">
                    <span>
                        Payment ID
                    </span>

                    <strong>
                        {
                            order.paymentId
                        }
                    </strong>
                </div>

                <div className="detail-row">
                    <span>
                        Payment Status
                    </span>

                    <strong className="paid">
                        {
                            order.paymentStatus
                        }
                    </strong>
                </div>

                <div className="detail-row">
                    <span>
                        Invoice
                    </span>

                    <strong>
                        {
                            order.invoiceNumber
                        }
                    </strong>
                </div>

                <div className="detail-row total">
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

            </section>

            {/* ADDRESS */}

            <section className="details-card">

                <h2>
                    Delivery Address
                </h2>

                <p>
                    {
                        order.deliveryAddress
                            ?.fullName
                    }
                    <br />

                    {
                        order.deliveryAddress
                            ?.mobile
                    }
                    <br />

                    {
                        order.deliveryAddress
                            ?.addressLine
                    }
                    <br />

                    {
                        order.deliveryAddress
                            ?.city
                    }
                    ,{" "}
                    {
                        order.deliveryAddress
                            ?.state
                    }
                    {" - "}
                    {
                        order.deliveryAddress
                            ?.pincode
                    }
                </p>

            </section>

        </div>
    );
};

export default ParentOrderDetails;