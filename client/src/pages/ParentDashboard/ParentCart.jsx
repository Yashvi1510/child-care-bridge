import React, {
    useEffect,
    useState,
} from "react";

import {
    FaMinus,
    FaPlus,
    FaTrash,
    FaShoppingBag,
    FaArrowRight,
    FaSpinner,
} from "react-icons/fa";

import {
    useNavigate,
} from "react-router-dom";

import api from "../../services/api";
import BackButton from "../../components/BackButton/BackButton";

import "./ParentCart.css";

const ParentCart = () => {
    const navigate =
        useNavigate();

    const [cart, setCart] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [updating, setUpdating] =
        useState("");

    const [error, setError] =
        useState("");

    const loadCart =
        async () => {
            try {
                setLoading(true);

                const response =
                    await api.get(
                        "/cart"
                    );

                setCart(
                    response.data?.cart
                );

                setError("");
            } catch (error) {
                console.error(
                    "Cart loading error:",
                    error
                );

                setError(
                    error.response?.data
                        ?.message ||
                    "Unable to load cart."
                );
            } finally {
                setLoading(false);
            }
        };

    useEffect(() => {
        loadCart();
    }, []);

    const updateQuantity =
        async (
            productId,
            quantity
        ) => {
            if (quantity < 1) {
                return;
            }

            try {
                setUpdating(
                    productId
                );

                const response =
                    await api.put(
                        `/cart/${productId}`,
                        {
                            quantity,
                        }
                    );

                setCart(
                    response.data?.cart
                );
            } catch (error) {
                alert(
                    error.response?.data
                        ?.message ||
                    "Unable to update quantity."
                );
            } finally {
                setUpdating("");
            }
        };

    const removeItem =
        async (productId) => {
            try {
                setUpdating(
                    productId
                );

                const response =
                    await api.delete(
                        `/cart/${productId}`
                    );

                setCart(
                    response.data?.cart
                );
            } catch (error) {
                alert(
                    error.response?.data
                        ?.message ||
                    "Unable to remove item."
                );
            } finally {
                setUpdating("");
            }
        };

    if (loading) {
        return (
            <div className="parent-cart-status">
                <FaSpinner className="spin" />
                <h3>
                    Loading your cart...
                </h3>
            </div>
        );
    }

    if (error) {
        return (
            <div className="parent-cart-status">
                <h3>
                    {error}
                </h3>

                <button
                    onClick={loadCart}
                >
                    Try Again
                </button>
            </div>
        );
    }

    const items =
        cart?.items || [];

    const totalItems = items.reduce(
        (sum, item) => sum + (item.quantity || 0),
        0
    );

    const subtotal = items.reduce(
        (sum, item) =>
            sum +
            (Number(item.product?.price) || 0) *
                (item.quantity || 0),
        0
    );

    return (
        <div className="parent-cart-page">

            <div style={{ marginBottom: "16px" }}>
                <BackButton fallbackPath="/parent-dashboard/shop" label="Back to Shop" />
            </div>

            <div className="parent-cart-heading">

                <div>
                    <span>
                        YOUR SHOPPING CART
                    </span>

                    <h1>
                        My Cart
                    </h1>
                </div>

                <div className="cart-count">
                    {totalItems}
                    {" "}
                    items
                </div>

            </div>

            {items.length ===
                0 ? (
                <div className="parent-cart-empty">

                    <FaShoppingBag />

                    <h2>
                        Your cart is empty
                    </h2>

                    <p>
                        Browse our approved
                        therapy and learning
                        products.
                    </p>

                    <button
                        onClick={() =>
                            navigate(
                                "/parent-dashboard/shop"
                            )
                        }
                    >
                        Shop Products
                    </button>

                </div>
            ) : (
                <div className="parent-cart-layout">

                    <div className="parent-cart-items">

                        {items.map(
                            (item) => (
                                <div
                                    className="parent-cart-item"
                                    key={
                                        item.product?._id || item._id
                                    }
                                >

                                    <img
                                        src={
                                            item.product?.images?.[0] ||
                                            "https://images.unsplash.com/photo-1607453998774-d533f65dac99?auto=format&fit=crop&w=400&q=80"
                                        }
                                        alt={
                                            item.product?.name
                                        }
                                    />

                                    <div className="cart-item-main">

                                        <small>
                                            {
                                                item.product?.category?.name
                                            }
                                        </small>

                                        <h3>
                                            {
                                                item.product?.name
                                            }
                                        </h3>

                                        <strong>
                                            ₹
                                            {Number(
                                                item.product?.price
                                            ).toLocaleString(
                                                "en-IN"
                                            )}
                                        </strong>

                                    </div>

                                    <div className="cart-quantity">

                                        <button
                                            disabled={
                                                updating ===
                                                item.product?._id
                                            }
                                            onClick={() =>
                                                updateQuantity(
                                                    item.product?._id,
                                                    item.quantity -
                                                        1
                                                )
                                            }
                                        >
                                            <FaMinus />
                                        </button>

                                        <span>
                                            {
                                                item.quantity
                                            }
                                        </span>

                                        <button
                                            disabled={
                                                updating ===
                                                item.product?._id
                                            }
                                            onClick={() =>
                                                updateQuantity(
                                                    item.product?._id,
                                                    item.quantity +
                                                        1
                                                )
                                            }
                                        >
                                            <FaPlus />
                                        </button>

                                    </div>

                                    <div className="cart-item-total">

                                        ₹
                                        {(
                                            (Number(item.product?.price) || 0) *
                                            item.quantity
                                        ).toLocaleString(
                                            "en-IN"
                                        )}

                                        <button
                                            onClick={() =>
                                                removeItem(
                                                    item.product?._id
                                                )
                                            }
                                        >
                                            <FaTrash />
                                        </button>

                                    </div>

                                </div>
                            )
                        )}

                    </div>

                    <aside className="parent-cart-summary">

                        <span>
                            ORDER SUMMARY
                        </span>

                        <h2>
                            Cart Total
                        </h2>

                        <div>
                            <p>
                                Items
                            </p>

                            <strong>
                                {totalItems}
                            </strong>
                        </div>

                        <div>
                            <p>
                                Subtotal
                            </p>

                            <strong>
                                ₹
                                {subtotal.toLocaleString(
                                    "en-IN"
                                )}
                            </strong>
                        </div>

                        <div>
                            <p>
                                Delivery
                            </p>

                            <strong>
                                FREE
                            </strong>
                        </div>

                        <hr />

                        <div className="cart-grand-total">
                            <p>
                                Total
                            </p>

                            <strong>
                                ₹
                                {subtotal.toLocaleString(
                                    "en-IN"
                                )}
                            </strong>
                        </div>

                        <button
                            className="checkout-button"
                            onClick={() =>
                                navigate(
                                    "/parent-dashboard/checkout"
                                )
                            }
                        >
                            Checkout
                            <FaArrowRight />
                        </button>

                    </aside>

                </div>
            )}

        </div>
    );
};

export default ParentCart;