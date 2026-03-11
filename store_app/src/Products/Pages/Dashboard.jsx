import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Dashboard() {
    const navigate = useNavigate();
    const [userType, setUserType] = useState(null);
    const [userName, setUserName] = useState("");
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [quantities, setQuantities] = useState({}); // ✅ Quantity per product

    const getToken = () => JSON.parse(localStorage.getItem("loginInfo"))?.token || null;

    useEffect(() => {
        const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
        if (!loginInfo) { navigate("/login"); return; }
        setUserType(loginInfo.userType);
        setUserName(loginInfo.name || loginInfo.username || "User");

        axios.get("http://localhost:8080/getproducts")
            .then(res => {
                setProducts(res.data);

                // ✅ Init quantity = 1 for each product
                const initQty = {};
                res.data.forEach(p => initQty[p.id] = 1);
                setQuantities(initQty);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [navigate]);

    // ✅ Update quantity with min/max validation
    const updateQty = (productId, value, maxQty) => {
        const qty = Math.max(1, Math.min(Number(value), maxQty));
        setQuantities(prev => ({ ...prev, [productId]: qty }));
    };

    // ✅ Add to cart with quantity
    const handleAddToCart = (product) => {
        const qty = quantities[product.id] || 1;
        const cart = JSON.parse(localStorage.getItem("cartItems")) || [];
        const itemsToAdd = Array(qty).fill(product);
        localStorage.setItem("cartItems", JSON.stringify([...cart, ...itemsToAdd]));
        toast.success(`${qty}x ${product.name} added to cart! 🛒`);
    };

    // ✅ Buy now with quantity
    const handleBuyNow = (product) => {
        const qty = quantities[product.id] || 1;
        navigate('/payment', {
            state: {
                cartItems: Array(qty).fill(product),
                totalAmount: parseFloat((product.price * qty).toFixed(2))
            }
        });
    };

    const handleDelete = async (productId) => {
        const token = getToken();
        if (!window.confirm("Delete this product?")) return;
        try {
            await axios.delete(`http://localhost:8080/deleteProduct/${productId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success("Deleted! ✅");
            setProducts(products.filter(p => p.id !== productId));
        } catch (error) {
            toast.error("Delete failed.");
        }
    };

    if (loading) return (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "90vh" }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #eef2ff, #f0f9ff, #faf5ff)",
            paddingBottom: "60px"
        }}>

            {/* ===== HERO BANNER ===== */}
            <section style={{
                margin: "20px 16px",
                padding: "40px 24px",
                textAlign: "center",
                background: "linear-gradient(135deg, #6366f1, #06b6d4)",
                color: "white",
                borderRadius: "24px",
                boxShadow: "0 20px 50px rgba(99,102,241,0.3)"
            }}>
                <h2 style={{
                    fontWeight: "800", marginBottom: "8px",
                    fontSize: "clamp(22px, 5vw, 36px)"
                }}>
                    Welcome, {userName} 👋
                </h2>
                <p style={{
                    opacity: 0.9, margin: 0,
                    fontSize: "clamp(13px, 3vw, 16px)"
                }}>
                    {userType === "seller" ? "Manage your products beautifully"
                        : userType === "admin" ? "You have full control over the store"
                            : "Explore premium products curated for you"}
                </p>

                {/* ✅ Quick action buttons */}
                <div style={{
                    display: "flex", gap: "12px",
                    justifyContent: "center", marginTop: "20px",
                    flexWrap: "wrap"
                }}>
                    {userType === "customer" && (
                        <>
                            <button
                                onClick={() => navigate('/view')}
                                style={{
                                    backgroundColor: "white", color: "#6366f1",
                                    border: "none", borderRadius: "25px",
                                    padding: "10px 24px", fontWeight: "700",
                                    cursor: "pointer", fontSize: "14px"
                                }}>
                                🛍️ Shop Now
                            </button>
                            <button
                                onClick={() => navigate('/cart')}
                                style={{
                                    backgroundColor: "rgba(255,255,255,0.2)",
                                    color: "white", border: "2px solid white",
                                    borderRadius: "25px", padding: "10px 24px",
                                    fontWeight: "700", cursor: "pointer", fontSize: "14px"
                                }}>
                                🛒 My Cart
                            </button>
                            <button
                                onClick={() => navigate('/orders')}
                                style={{
                                    backgroundColor: "rgba(255,255,255,0.2)",
                                    color: "white", border: "2px solid white",
                                    borderRadius: "25px", padding: "10px 24px",
                                    fontWeight: "700", cursor: "pointer", fontSize: "14px"
                                }}>
                                📦 My Orders
                            </button>
                        </>
                    )}
                    {(userType === "seller" || userType === "admin") && (
                        <>
                            <button
                                onClick={() => navigate('/add')}
                                style={{
                                    backgroundColor: "white", color: "#6366f1",
                                    border: "none", borderRadius: "25px",
                                    padding: "10px 24px", fontWeight: "700",
                                    cursor: "pointer", fontSize: "14px"
                                }}>
                                ➕ Add Product
                            </button>
                            <button
                                onClick={() => navigate('/view')}
                                style={{
                                    backgroundColor: "rgba(255,255,255,0.2)",
                                    color: "white", border: "2px solid white",
                                    borderRadius: "25px", padding: "10px 24px",
                                    fontWeight: "700", cursor: "pointer", fontSize: "14px"
                                }}>
                                📦 View Products
                            </button>
                            {userType === "admin" && (
                                <button
                                    onClick={() => navigate('/admin')}
                                    style={{
                                        backgroundColor: "rgba(255,255,255,0.2)",
                                        color: "white", border: "2px solid white",
                                        borderRadius: "25px", padding: "10px 24px",
                                        fontWeight: "700", cursor: "pointer", fontSize: "14px"
                                    }}>
                                    👑 Admin Panel
                                </button>
                            )}
                        </>
                    )}
                </div>
            </section>

            <div className="container-fluid px-3 px-md-4">

                <div style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "center", marginBottom: "20px", marginTop: "24px",
                    flexWrap: "wrap", gap: "10px"
                }}>
                    <h4 style={{ fontWeight: "700", color: "#1e293b", margin: 0 }}>
                        {userType === "seller" ? "Your Products" :
                            userType === "admin" ? "All Products" : "Featured Products"}
                    </h4>
                    {products.length > 8 && (
                        <button
                            onClick={() => navigate('/view')}
                            style={{
                                backgroundColor: "#eef2ff", color: "#6366f1",
                                border: "none", borderRadius: "20px",
                                padding: "8px 18px", fontWeight: "600",
                                cursor: "pointer", fontSize: "14px"
                            }}>
                            View All →
                        </button>
                    )}
                </div>

                {/* ===== PRODUCTS GRID ===== */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                    gap: "20px"
                }}>
                    {products.slice(0, 8).map((product) => (
                        <div key={product.id} style={{
                            background: "white",
                            borderRadius: "20px",
                            boxShadow: "0 10px 30px rgba(0,0,0,0.07)",
                            padding: "20px",
                            transition: "transform 0.2s",
                            display: "flex",
                            flexDirection: "column"
                        }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-4px)"}
                            onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
                        >
                            {/* Product Image */}
                            {product.image && (
                                <div style={{ textAlign: "center", marginBottom: "14px" }}>
                                    <img
                                        src={`data:image/jpeg;base64,${product.image}`}
                                        alt={product.name}
                                        style={{ height: "140px", objectFit: "contain", maxWidth: "100%" }}
                                    />
                                </div>
                            )}

                            {/* Product Info */}
                            <h6 style={{ fontWeight: "700", marginBottom: "4px", fontSize: "15px" }}>
                                {product.name}
                            </h6>
                            <p style={{ color: "#94a3b8", fontSize: "13px", marginBottom: "4px" }}>
                                {product.category?.name}
                            </p>
                            <p style={{ color: "#94a3b8", fontSize: "13px", marginBottom: "8px" }}>
                                Available: {product.quantity}
                            </p>

                            {/* Stock badges */}
                            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" }}>
                                <span style={{
                                    fontSize: "11px", padding: "3px 10px", borderRadius: "10px",
                                    backgroundColor: product.inStock ? "#dcfce7" : "#fee2e2",
                                    color: product.inStock ? "#16a34a" : "#dc2626"
                                }}>
                                    {product.inStock ? "✅ In Stock" : "❌ Out of Stock"}
                                </span>
                                {product.quantity <= 5 && product.quantity > 0 && (
                                    <span style={{
                                        fontSize: "11px", padding: "3px 10px", borderRadius: "10px",
                                        backgroundColor: "#fef9c3", color: "#ca8a04"
                                    }}>
                                        ⚠️ Only {product.quantity} left!
                                    </span>
                                )}
                            </div>

                            {/* Price */}
                            <div style={{ fontWeight: "700", color: "#6366f1", fontSize: "16px", marginBottom: "12px" }}>
                                Rs. {product.price}
                                {/* ✅ Show total price when qty > 1 */}
                                {quantities[product.id] > 1 && (
                                    <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "500", marginLeft: "6px" }}>
                                        × {quantities[product.id]} = Rs. {(product.price * quantities[product.id]).toFixed(2)}
                                    </span>
                                )}
                            </div>

                            {/* ✅ QUANTITY SELECTOR — customers only */}
                            {userType === "customer" && product.inStock && (
                                <div style={{
                                    display: "flex", alignItems: "center", gap: "8px",
                                    marginBottom: "12px", backgroundColor: "#f8fafc",
                                    borderRadius: "12px", padding: "8px 12px"
                                }}>
                                    <span style={{ fontSize: "13px", fontWeight: "600", color: "#64748b" }}>
                                        Qty:
                                    </span>

                                    {/* Minus */}
                                    <button
                                        onClick={() => updateQty(product.id, (quantities[product.id] || 1) - 1, product.quantity)}
                                        disabled={quantities[product.id] <= 1}
                                        style={{
                                            width: "28px", height: "28px",
                                            borderRadius: "50%", border: "none",
                                            backgroundColor: quantities[product.id] <= 1 ? "#e2e8f0" : "#6366f1",
                                            color: quantities[product.id] <= 1 ? "#94a3b8" : "white",
                                            fontWeight: "700", fontSize: "16px",
                                            cursor: quantities[product.id] <= 1 ? "not-allowed" : "pointer",
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            flexShrink: 0
                                        }}>
                                        −
                                    </button>

                                    {/* Input */}
                                    <input
                                        type="number"
                                        min="1"
                                        max={product.quantity}
                                        value={quantities[product.id] || 1}
                                        onChange={(e) => updateQty(product.id, e.target.value, product.quantity)}
                                        style={{
                                            width: "44px", textAlign: "center",
                                            border: "1.5px solid #e2e8f0",
                                            borderRadius: "8px", padding: "4px",
                                            fontSize: "14px", fontWeight: "600", outline: "none"
                                        }}
                                    />

                                    {/* Plus */}
                                    <button
                                        onClick={() => updateQty(product.id, (quantities[product.id] || 1) + 1, product.quantity)}
                                        disabled={quantities[product.id] >= product.quantity}
                                        style={{
                                            width: "28px", height: "28px",
                                            borderRadius: "50%", border: "none",
                                            backgroundColor: quantities[product.id] >= product.quantity ? "#e2e8f0" : "#6366f1",
                                            color: quantities[product.id] >= product.quantity ? "#94a3b8" : "white",
                                            fontWeight: "700", fontSize: "16px",
                                            cursor: quantities[product.id] >= product.quantity ? "not-allowed" : "pointer",
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            flexShrink: 0
                                        }}>
                                        +
                                    </button>

                                    <span style={{ fontSize: "11px", color: "#94a3b8", marginLeft: "auto", whiteSpace: "nowrap" }}>
                                        Max: {product.quantity}
                                    </span>
                                </div>
                            )}

                            {/* ===== CUSTOMER BUTTONS ===== */}
                            {userType === "customer" && (
                                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "auto" }}>
                                    <button
                                        onClick={() => handleAddToCart(product)}
                                        disabled={!product.inStock}
                                        style={{
                                            background: product.inStock
                                                ? "linear-gradient(135deg, #6366f1, #06b6d4)"
                                                : "#e2e8f0",
                                            color: product.inStock ? "white" : "#94a3b8",
                                            border: "none", borderRadius: "25px",
                                            padding: "10px", fontWeight: "600",
                                            cursor: product.inStock ? "pointer" : "not-allowed",
                                            fontSize: "14px"
                                        }}>
                                        {product.inStock
                                            ? `🛒 Add ${quantities[product.id] > 1 ? quantities[product.id] + "x " : ""}to Cart`
                                            : "Out of Stock"}
                                    </button>

                                    {product.inStock && (
                                        <button
                                            onClick={() => handleBuyNow(product)}
                                            style={{
                                                background: "linear-gradient(135deg, #22c55e, #16a34a)",
                                                color: "white", border: "none",
                                                borderRadius: "25px", padding: "10px",
                                                fontWeight: "600", cursor: "pointer", fontSize: "14px"
                                            }}>
                                            ⚡ Buy {quantities[product.id] > 1 ? quantities[product.id] + "x " : ""}Now
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* ===== SELLER / ADMIN BUTTONS ===== */}
                            {(userType === "seller" || userType === "admin") && (
                                <div style={{ display: "flex", gap: "8px", marginTop: "auto" }}>
                                    <Link to={`/edit/${product.id}`}
                                        style={{
                                            flex: 1, textAlign: "center", padding: "9px",
                                            borderRadius: "20px", border: "1.5px solid #6366f1",
                                            color: "#6366f1", textDecoration: "none",
                                            fontWeight: "600", fontSize: "14px"
                                        }}>
                                        ✏️ Edit
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(product.id)}
                                        style={{
                                            flex: 1, padding: "9px",
                                            borderRadius: "20px", border: "1.5px solid #ef4444",
                                            color: "#ef4444", background: "none",
                                            fontWeight: "600", fontSize: "14px", cursor: "pointer"
                                        }}>
                                        🗑️ Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* View All Button */}
                {products.length > 8 && (
                    <div style={{ textAlign: "center", marginTop: "30px" }}>
                        <button onClick={() => navigate('/view')}
                            style={{
                                background: "linear-gradient(135deg, #6366f1, #06b6d4)",
                                color: "white", border: "none",
                                borderRadius: "25px", padding: "12px 32px",
                                fontWeight: "600", fontSize: "15px", cursor: "pointer",
                                boxShadow: "0 8px 20px rgba(99,102,241,0.3)"
                            }}>
                            View All Products →
                        </button>
                    </div>
                )}
            </div>

            {/* ===== FOOTER ===== */}
            <footer style={{
                margin: "50px 16px 0",
                padding: "28px 20px",
                background: "linear-gradient(135deg, #6366f1, #06b6d4)",
                borderRadius: "24px",
                textAlign: "center",
                color: "white"
            }}>
                <h5 style={{ fontWeight: "700", marginBottom: "6px" }}>🛍️ My Store</h5>
                <p style={{ opacity: 0.9, margin: 0, fontSize: "14px" }}>
                    Delivering premium products with style.
                </p>
                <small style={{ opacity: 0.7 }}>© 2026 Store Management System</small>
            </footer>

        </div>
    );
}

export default Dashboard;