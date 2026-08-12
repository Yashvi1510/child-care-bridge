import React, {
    useEffect,
    useState,
} from "react";

import {
    FaCreditCard,
    FaCheckCircle,
    FaSpinner,
    FaMapMarkerAlt,
} from "react-icons/fa";

import {
    useNavigate,
} from "react-router-dom";

import api from "../../services/api";
import BackButton from "../../components/BackButton/BackButton";

import "./ParentCheckout.css";

const ParentCheckout = () => {
    const navigate =
        useNavigate();

    const [cart, setCart] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [processing, setProcessing] =
        useState(false);

    const [success, setSuccess] =
        useState(null);

    const [paymentMethod, setPaymentMethod] =
        useState("demo_upi");

    const [form, setForm] =
        useState({
            fullName: "",
            mobile: "",
            addressLine: "",
            city: "",
            state: "",
            pincode: "",
        });

    useEffect(() => {
        loadCart();
    }, []);

    const loadCart =
        async () => {
            try {
                const response =
                    await api.get(
                        "/cart"
                    );

                setCart(
                    response.data?.cart
                );
            } catch (error) {
                console.error(
                    error
                );
            } finally {
                setLoading(false);
            }
        };

    const change =
        (field, value) => {
            setForm({
                ...form,
                [field]: value,
            });
        };

    const submit =
        async (event) => {
            event.preventDefault();

            try {
                setProcessing(true);

                const response =
                    await api.post(
                        "/orders/checkout",
                        {
                            paymentMethod,

                            deliveryAddress:
                                form,
                        }
                    );

                setSuccess(
                    response.data
                );
            } catch (error) {
                alert(
                    error.response?.data
                        ?.message ||
                    "Checkout failed."
                );
            } finally {
                setProcessing(false);
            }
        };

    if (loading) {
        return (
            <div className="checkout-status">
                <FaSpinner className="spin" />
                Loading checkout...
            </div>
        );
    }

    if (
        !cart ||
        !cart.items?.length
    ) {
        return (
            <div className="checkout-status">
                <h2>
                    Your cart is empty.
                </h2>

                <button
                    onClick={() =>
                        navigate(
                            "/parent-dashboard/shop"
                        )
                    }
                >
                    Continue Shopping
                </button>
            </div>
        );
    }

    if (success) {
        return (
            <div className="payment-success">

                <FaCheckCircle />

                <h1>
                    Payment Successful!
                </h1>

                <p>
                    Your CareBridge AI
                    order has been placed.
                </p>

                <div>
                    <strong>
                        Order ID
                    </strong>

                    <span>
                        {
                            success.order
                                ?.orderNumber
                        }
                    </span>
                </div>

                <div>
                    <strong>
                        Payment ID
                    </strong>

                    <span>
                        {
                            success.order
                                ?.paymentId
                        }
                    </span>
                </div>

                <div>
                    <strong>
                        Invoice
                    </strong>

                    <span>
                        {
                            success.order
                                ?.invoiceNumber
                        }
                    </span>
                </div>

                <p className="email-note">
                    {success.emailSent
                        ? "Your order bill has been sent to your registered email."
                        : "Order placed successfully. Email service is not configured yet."}
                </p>

                <div className="success-buttons">

                    <button
                        onClick={() =>
                            navigate(
                                `/parent-dashboard/orders/${success.order?._id}`
                            )
                        }
                    >
                        Track Order
                    </button>

                    <button
                        onClick={() =>
                            navigate(
                                "/parent-dashboard/shop"
                            )
                        }
                    >
                        Continue Shopping
                    </button>

                </div>

            </div>
        );
    }

    const subtotal = cart.items.reduce(
        (sum, item) => sum + (Number(item.product?.price) || 0) * (item.quantity || 0),
        0
    );

    return (
        <div className="parent-checkout">

            <div style={{ marginBottom: "16px" }}>
                <BackButton fallbackPath="/parent-dashboard/cart" label="Back to Cart" />
            </div>

            <div className="checkout-header">

                <span>
                    SECURE DEMO CHECKOUT
                </span>

                <h1>
                    Complete Your Order
                </h1>

                <p>
                    This project currently uses
                    simulated payment. No real
                    money will be charged.
                </p>

            </div>

            <div className="checkout-layout">

                <form
                    className="checkout-form"
                    onSubmit={submit}
                >

                    <section>

                        <h2>
                            <FaMapMarkerAlt />
                            Delivery Address
                        </h2>

                        <div className="checkout-grid">

                            <input
                                placeholder="Full Name"
                                value={
                                    form.fullName
                                }
                                onChange={(e) =>
                                    change(
                                        "fullName",
                                        e.target.value
                                    )
                                }
                                required
                            />

                            <input
                                placeholder="Mobile Number"
                                value={
                                    form.mobile
                                }
                                onChange={(e) =>
                                    change(
                                        "mobile",
                                        e.target.value
                                    )
                                }
                                required
                            />

                            <textarea
                                className="full"
                                placeholder="Address"
                                value={
                                    form.addressLine
                                }
                                onChange={(e) =>
                                    change(
                                        "addressLine",
                                        e.target.value
                                    )
                                }
                                required
                            />

                            <input
                                placeholder="City"
                                value={
                                    form.city
                                }
                                onChange={(e) =>
                                    change(
                                        "city",
                                        e.target.value
                                    )
                                }
                                required
                            />

                            <input
                                placeholder="State"
                                value={
                                    form.state
                                }
                                onChange={(e) =>
                                    change(
                                        "state",
                                        e.target.value
                                    )
                                }
                                required
                            />

                            <input
                                placeholder="Pincode"
                                value={
                                    form.pincode
                                }
                                onChange={(e) =>
                                    change(
                                        "pincode",
                                        e.target.value
                                    )
                                }
                                required
                            />

                        </div>

                    </section>

                    <section>

                        <h2>
                            <FaCreditCard />
                            Demo Payment
                        </h2>

                        <label className="payment-option">

                            <input
                                type="radio"
                                checked={
                                    paymentMethod ===
                                    "demo_upi"
                                }
                                onChange={() =>
                                    setPaymentMethod(
                                        "demo_upi"
                                    )
                                }
                            />

                            Demo UPI

                        </label>

                        <label className="payment-option">

                            <input
                                type="radio"
                                checked={
                                    paymentMethod ===
                                    "demo_card"
                                }
                                onChange={() =>
                                    setPaymentMethod(
                                        "demo_card"
                                    )
                                }
                            />

                            Demo Card

                        </label>

                        <label className="payment-option">

                            <input
                                type="radio"
                                checked={
                                    paymentMethod ===
                                    "demo_cod"
                                }
                                onChange={() =>
                                    setPaymentMethod(
                                        "demo_cod"
                                    )
                                }
                            />

                            Demo Cash on Delivery

                        </label>

                        <button
                            className="pay-button"
                            disabled={
                                processing
                            }
                        >
                            {processing ? (
                                <>
                                    <FaSpinner className="spin" />
                                    Processing Demo Payment...
                                </>
                            ) : (
                                <>
                                    <FaCreditCard />
                                    Pay ₹
                                    {Number(
                                        subtotal
                                    ).toLocaleString(
                                        "en-IN"
                                    )}
                                </>
                            )}
                        </button>

                    </section>

                </form>

                <aside className="checkout-summary">

                    <span>
                        ORDER SUMMARY
                    </span>

                    <h2>
                        Your Products
                    </h2>

                    {cart.items.map(
                        (item) => (
                            <div
                                className="checkout-item"
                                key={
                                    item.product?._id
                                }
                            >

                                <div>
                                    <strong>
                                        {
                                            item.product?.name
                                        }
                                    </strong>

                                    <small>
                                        Qty:{" "}
                                        {
                                            item.quantity
                                        }
                                    </small>
                                </div>

                                <strong>
                                    ₹
                                    {(
                                        (Number(item.product?.price) || 0) *
                                        item.quantity
                                    ).toLocaleString(
                                        "en-IN"
                                    )}
                                </strong>

                            </div>
                        )
                    )}

                    <hr />

                    <div>
                        <span>
                            Subtotal
                        </span>

                        <strong>
                            ₹
                            {Number(
                                subtotal
                            ).toLocaleString(
                                "en-IN"
                            )}
                        </strong>
                    </div>

                    <div>
                        <span>
                            Delivery
                        </span>

                        <strong>
                            FREE
                        </strong>
                    </div>

                    <hr />

                    <div className="checkout-total">
                        <span>
                            Total
                        </span>

                        <strong>
                            ₹
                            {Number(
                                subtotal
                            ).toLocaleString(
                                "en-IN"
                            )}
                        </strong>
                    </div>

                </aside>

            </div>

        </div>
    );
};

export default ParentCheckout;