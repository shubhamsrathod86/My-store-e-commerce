import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

function Cart() {

    const initialCartItems = JSON.parse(localStorage.getItem("cartItems")) || [];
    const [cartItems, setCartItems] = useState(initialCartItems);
    const navigate = useNavigate();

    const removeFromCart = (index) => {
        const updated = [...cartItems];
        updated.splice(index, 1);
        setCartItems(updated);
        localStorage.setItem("cartItems", JSON.stringify(updated));
        toast.success("Item removed from cart! 🗑️");
    };

    const buyProduct = (product) => {
        navigate('/payment', {
            state: {
                cartItems: [product],
                totalAmount: product.price
            }
        });
    };

    const totalPrice = cartItems.reduce((sum, item) => sum + Number(item.price), 0);

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #eef2ff, #e0f2fe, #f0f9ff)",
            padding: "40px 16px"
        }}>
            <div style={{ maxWidth: "1200px", margin: "0 auto" }}>

                {/* ===== HEADER ===== */}
                <h2 style={{
                    textAlign: "center", fontWeight: "800",
                    color: "#1e293b", marginBottom: "6px",
                    fontSize: "clamp(24px, 5vw, 34px)"
                }}>
                    🛒 My Cart
                </h2>
                <p style={{
                    textAlign: "center", color: "#94a3b8",
                    marginBottom: "36px", fontSize: "15px"
                }}>
                    {cartItems.length} {cartItems.length === 1 ? "item" : "items"} in your cart
                </p>

                {/* ===== EMPTY CART ===== */}
                {cartItems.length === 0 ? (
                    <div style={{
                        textAlign: "center", padding: "80px 20px",
                        backgroundColor: "white", borderRadius: "24px",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.06)"
                    }}>
                        <div style={{ fontSize: "80px", marginBottom: "20px" }}>🛒</div>
                        <h4 style={{ color: "#1e293b", fontWeight: "700", marginBottom: "10px" }}>
                            Your cart is empty
                        </h4>
                        <p style={{ color: "#94a3b8", marginBottom: "28px", fontSize: "15px" }}>
                            Add some products to get started!
                        </p>
                        <button
                            onClick={() => navigate('/view')}
                            style={{
                                background: "linear-gradient(135deg, #1e3c72, #4e73df)",
                                color: "white", border: "none",
                                borderRadius: "25px", padding: "14px 36px",
                                fontWeight: "700", cursor: "pointer", fontSize: "16px"
                            }}>
                            Browse Products →
                        </button>
                    </div>
                ) : (
                    <div>

                        {/* ===== PRODUCT CARDS GRID ===== */}
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                            gap: "24px",
                            marginBottom: "40px"
                        }}>
                            {cartItems.map((item, index) => (
                                <div key={index} style={{
                                    backgroundColor: "white",
                                    borderRadius: "24px",
                                    boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
                                    padding: "24px",
                                    display: "flex",
                                    flexDirection: "column",
                                    transition: "transform 0.25s, box-shadow 0.25s"
                                }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = "translateY(-6px)";
                                        e.currentTarget.style.boxShadow = "0 20px 50px rgba(0,0,0,0.12)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = "translateY(0)";
                                        e.currentTarget.style.boxShadow = "0 10px 35px rgba(0,0,0,0.08)";
                                    }}
                                >
                                    {/* ✅ Bigger Product Image */}
                                    {item.image ? (
                                        <div style={{
                                            textAlign: "center",
                                            backgroundColor: "#f8fafc",
                                            borderRadius: "16px",
                                            padding: "20px",
                                            marginBottom: "18px"
                                        }}>
                                            <img
                                                src={`data:image/jpeg;base64,${item.image}`}
                                                alt={item.name}
                                                style={{
                                                    height: "180px",
                                                    objectFit: "contain",
                                                    maxWidth: "100%"
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <div style={{
                                            height: "180px", backgroundColor: "#f8fafc",
                                            borderRadius: "16px", display: "flex",
                                            alignItems: "center", justifyContent: "center",
                                            fontSize: "60px", marginBottom: "18px"
                                        }}>
                                            📦
                                        </div>
                                    )}

                                    {/* Category Badge */}
                                    {item.category?.name && (
                                        <span style={{
                                            display: "inline-block",
                                            backgroundColor: "#eef2ff", color: "#4f46e5",
                                            fontSize: "11px", fontWeight: "600",
                                            padding: "4px 12px", borderRadius: "20px",
                                            marginBottom: "10px", width: "fit-content"
                                        }}>
                                            {item.category.name}
                                        </span>
                                    )}

                                    {/* Product Name */}
                                    <h5 style={{
                                        fontWeight: "700", marginBottom: "6px",
                                        fontSize: "17px", color: "#1e293b",
                                        lineHeight: "1.3"
                                    }}>
                                        {item.name}
                                    </h5>

                                    {/* Supplier */}
                                    {item.supplier && (
                                        <p style={{
                                            color: "#94a3b8", fontSize: "13px",
                                            marginBottom: "12px"
                                        }}>
                                            Supplier: {item.supplier}
                                        </p>
                                    )}

                                    {/* Price */}
                                    <p style={{
                                        fontWeight: "800", color: "#4f46e5",
                                        fontSize: "22px", marginBottom: "18px"
                                    }}>
                                        Rs. {Number(item.price).toLocaleString('en-IN')}
                                    </p>

                                    {/* ✅ Bigger Buttons */}
                                    <div style={{
                                        display: "flex", flexDirection: "column",
                                        gap: "10px", marginTop: "auto"
                                    }}>
                                        <button
                                            onClick={() => buyProduct(item)}
                                            style={{
                                                background: "linear-gradient(135deg, #22c55e, #16a34a)",
                                                color: "white", border: "none",
                                                borderRadius: "25px", padding: "13px",
                                                fontWeight: "700", fontSize: "15px",
                                                cursor: "pointer",
                                                boxShadow: "0 6px 16px rgba(34,197,94,0.3)"
                                            }}>
                                            ⚡ Buy Now
                                        </button>
                                        <button
                                            onClick={() => removeFromCart(index)}
                                            style={{
                                                background: "none",
                                                color: "#ef4444",
                                                border: "2px solid #ef4444",
                                                borderRadius: "25px", padding: "12px",
                                                fontWeight: "700", fontSize: "15px",
                                                cursor: "pointer",
                                                transition: "0.2s"
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.backgroundColor = "#ef4444";
                                                e.currentTarget.style.color = "white";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.backgroundColor = "transparent";
                                                e.currentTarget.style.color = "#ef4444";
                                            }}>
                                            🗑️ Remove
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* ===== ORDER SUMMARY — FULL WIDTH BELOW CARDS ===== */}
                        <div style={{
                            backgroundColor: "white",
                            borderRadius: "24px",
                            boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
                            padding: "32px 40px"
                        }}>
                            <h4 style={{
                                fontWeight: "700", color: "#1e293b",
                                marginBottom: "24px", fontSize: "20px"
                            }}>
                                📋 Order Summary
                            </h4>

                            {/* Item rows */}
                            <div style={{ marginBottom: "20px" }}>
                                {cartItems.map((item, i) => (
                                    <div key={i} style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        padding: "14px 0",
                                        borderBottom: i < cartItems.length - 1
                                            ? "1px solid #f1f5f9" : "none"
                                    }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                            {item.image && (
                                                <img
                                                    src={`data:image/jpeg;base64,${item.image}`}
                                                    alt={item.name}
                                                    style={{
                                                        width: "48px", height: "48px",
                                                        objectFit: "contain", borderRadius: "10px",
                                                        backgroundColor: "#f8fafc", padding: "4px"
                                                    }}
                                                />
                                            )}
                                            <div>
                                                <p style={{
                                                    margin: 0, fontWeight: "600",
                                                    color: "#1e293b", fontSize: "15px"
                                                }}>
                                                    {item.name}
                                                </p>
                                                <p style={{
                                                    margin: 0, color: "#94a3b8",
                                                    fontSize: "12px"
                                                }}>
                                                    {item.category?.name}
                                                </p>
                                            </div>
                                        </div>
                                        <span style={{
                                            fontWeight: "700", color: "#4f46e5",
                                            fontSize: "16px"
                                        }}>
                                            Rs. {Number(item.price).toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* Divider */}
                            <hr style={{ borderColor: "#f1f5f9", margin: "20px 0" }} />

                            {/* Total + Buttons Row */}
                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "20px"
                            }}>
                                {/* Total */}
                                <div>
                                    <p style={{
                                        color: "#94a3b8", fontSize: "14px",
                                        marginBottom: "4px"
                                    }}>
                                        {cartItems.length} item{cartItems.length > 1 ? "s" : ""} total
                                    </p>
                                    <div style={{
                                        display: "flex", alignItems: "baseline", gap: "8px"
                                    }}>
                                        <span style={{
                                            fontWeight: "800", fontSize: "32px", color: "#4f46e5"
                                        }}>
                                            Rs. {totalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                                    <button
                                        onClick={() => navigate('/view')}
                                        style={{
                                            padding: "14px 28px",
                                            backgroundColor: "#f8fafc",
                                            color: "#1e3c72",
                                            border: "2px solid #e2e8f0",
                                            borderRadius: "25px", fontWeight: "600",
                                            fontSize: "15px", cursor: "pointer"
                                        }}>
                                        ← Continue Shopping
                                    </button>

                                    <button
                                        onClick={() => navigate('/payment', {
                                            state: {
                                                cartItems,
                                                totalAmount: parseFloat(totalPrice.toFixed(2))
                                            }
                                        })}
                                        style={{
                                            padding: "14px 36px",
                                            background: "linear-gradient(135deg, #1e3c72, #4e73df)",
                                            color: "white", border: "none",
                                            borderRadius: "25px", fontWeight: "700",
                                            fontSize: "16px", cursor: "pointer",
                                            boxShadow: "0 8px 20px rgba(30,60,114,0.3)"
                                        }}>
                                        Proceed to Payment →
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
}

export default Cart;