import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function AdminDashboard() {

    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [stockAlerts, setStockAlerts] = useState([]); // ✅ New
    const [activeTab, setActiveTab] = useState("overview");
    const [loading, setLoading] = useState(true);

    const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
    const token = loginInfo?.token;
    const adminName = loginInfo?.name || "Admin";

    useEffect(() => {
        if (!loginInfo || loginInfo.userType !== "admin") {
            navigate("/login");
            return;
        }
        fetchAll();
    }, []);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [productsRes, usersRes, ordersRes, stockRes] = await Promise.all([
                axios.get("http://localhost:8080/getproducts"),
                axios.get("http://localhost:8080/getusers", {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                axios.get("http://localhost:8080/allorders", {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                axios.get("http://localhost:8080/lowstock", { // ✅ New
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);
            setProducts(productsRes.data);
            setUsers(usersRes.data);
            setOrders(ordersRes.data);
            setStockAlerts(stockRes.data); // ✅ New
        } catch (err) {
            console.error(err);
            try {
                const productsRes = await axios.get("http://localhost:8080/getproducts");
                setProducts(productsRes.data);
            } catch (e) {
                console.error(e);
            }
        } finally {
            setLoading(false);
        }
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            await axios.put(
                `http://localhost:8080/updateorderstatus/${orderId}`,
                { status: newStatus },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            toast.success("Status updated! ✅");
            fetchAll();
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    const handleDeleteProduct = async (productId) => {
        if (!window.confirm("Delete this product?")) return;
        try {
            await axios.delete(`http://localhost:8080/deleteProduct/${productId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success("Product deleted!");
            setProducts(products.filter(p => p.id !== productId));
        } catch (err) {
            toast.error(err.response?.data || "Delete failed");
        }
    };

    const totalProducts = products.length;
    const inStockProducts = products.filter(p => p.inStock).length;
    const outOfStockProducts = products.filter(p => !p.inStock).length;
    const totalSellers = users.filter(u => u.userType === "seller").length;
    const totalCustomers = users.filter(u => u.userType === "customer").length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === "PENDING").length;

    const tabStyle = (tab) => ({
        padding: "10px 24px", borderRadius: "25px", border: "none",
        fontWeight: "600", cursor: "pointer", transition: "0.3s",
        backgroundColor: activeTab === tab ? "#1e3c72" : "#f1f5f9",
        color: activeTab === tab ? "white" : "#334155"
    });

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center" style={{ height: "90vh" }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #eef2ff, #f0f9ff, #faf5ff)",
            paddingBottom: "80px"
        }}>

            {/* HERO */}
            <section style={{
                margin: "40px 30px", padding: "50px 40px", textAlign: "center",
                background: "linear-gradient(135deg, #1e3c72, #4e73df)",
                color: "white", borderRadius: "30px",
                boxShadow: "0 20px 60px rgba(30,60,114,0.3)"
            }}>
                <h1 className="fw-bold mb-2">👑 Admin Panel</h1>
                <p style={{ opacity: 0.9 }}>Welcome, {adminName} — Full control over the store</p>
            </section>

            <div className="container">

                {/* STATS */}
                <div className="row g-3 mb-4">
                    {[
                        { label: "Total Products", value: totalProducts, color: "#4f46e5", icon: "📦" },
                        { label: "In Stock", value: inStockProducts, color: "#16a34a", icon: "✅" },
                        { label: "Out of Stock", value: outOfStockProducts, color: "#dc2626", icon: "❌" },
                        { label: "Total Sellers", value: totalSellers, color: "#d97706", icon: "🏪" },
                        { label: "Total Customers", value: totalCustomers, color: "#0891b2", icon: "👥" },
                        { label: "Total Orders", value: totalOrders, color: "#7c3aed", icon: "🛍️" },
                        { label: "Pending Orders", value: pendingOrders, color: "#ca8a04", icon: "⏳" },
                        { label: "Low Stock", value: stockAlerts.length, color: "#dc2626", icon: "⚠️" }, // ✅ New
                    ].map((stat, index) => (
                        <div className="col-6 col-md-3 col-lg-2" key={index}>
                            <div style={{
                                backgroundColor: "white", borderRadius: "20px",
                                padding: "20px", textAlign: "center",
                                boxShadow: "0 10px 30px rgba(0,0,0,0.06)"
                            }}>
                                <div style={{ fontSize: "28px" }}>{stat.icon}</div>
                                <div style={{ fontSize: "28px", fontWeight: "700", color: stat.color }}>
                                    {stat.value}
                                </div>
                                <div className="text-muted small">{stat.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* TABS */}
                <div className="d-flex gap-2 mb-4 flex-wrap">
                    <button style={tabStyle("overview")} onClick={() => setActiveTab("overview")}>
                        📊 Overview
                    </button>
                    <button style={tabStyle("products")} onClick={() => setActiveTab("products")}>
                        📦 All Products
                    </button>
                    <button style={tabStyle("users")} onClick={() => setActiveTab("users")}>
                        👥 All Users
                    </button>
                    <button style={tabStyle("orders")} onClick={() => setActiveTab("orders")}>
                        🛍️ All Orders
                    </button>
                    <button style={tabStyle("stock")} onClick={() => setActiveTab("stock")}>
                        ⚠️ Stock Alerts
                        {stockAlerts.length > 0 && (
                            <span style={{
                                marginLeft: "6px", backgroundColor: "#dc2626",
                                color: "white", borderRadius: "50%",
                                width: "18px", height: "18px",
                                fontSize: "11px", display: "inline-flex",
                                alignItems: "center", justifyContent: "center",
                                fontWeight: "700"
                            }}>
                                {stockAlerts.length}
                            </span>
                        )}
                    </button>
                </div>

                {/* ===== OVERVIEW TAB ===== */}
                {activeTab === "overview" && (
                    <div className="row g-4">

                        {/* Recent Products */}
                        <div className="col-md-6">
                            <div style={{
                                backgroundColor: "white", borderRadius: "20px",
                                padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.06)"
                            }}>
                                <h5 className="fw-bold mb-3" style={{ color: "#1e3c72" }}>
                                    📦 Recent Products
                                </h5>
                                {products.slice(0, 5).map(p => (
                                    <div key={p.id}
                                        className="d-flex justify-content-between align-items-center mb-3 pb-2"
                                        style={{ borderBottom: "1px solid #f1f5f9" }}>
                                        <div className="d-flex align-items-center gap-2">
                                            {p.image && (
                                                <img src={`data:image/jpeg;base64,${p.image}`} alt={p.name}
                                                    style={{ width: "40px", height: "40px", objectFit: "contain", borderRadius: "8px" }} />
                                            )}
                                            <div>
                                                <p className="mb-0 fw-semibold small">{p.name}</p>
                                                <p className="mb-0 text-muted" style={{ fontSize: "12px" }}>
                                                    {p.category?.name}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-end">
                                            <p className="mb-0 fw-bold" style={{ color: "#4f46e5" }}>
                                                Rs. {p.price}
                                            </p>
                                            <span style={{
                                                fontSize: "11px", padding: "2px 8px", borderRadius: "10px",
                                                backgroundColor: p.inStock ? "#dcfce7" : "#fee2e2",
                                                color: p.inStock ? "#16a34a" : "#dc2626"
                                            }}>
                                                {p.inStock ? "In Stock" : "Out of Stock"}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                                <button className="btn w-100 mt-2"
                                    style={{ backgroundColor: "#f1f5f9", borderRadius: "15px", border: "none", color: "#1e3c72", fontWeight: "600" }}
                                    onClick={() => setActiveTab("products")}>
                                    View All Products →
                                </button>
                            </div>
                        </div>

                        {/* Recent Orders */}
                        <div className="col-md-6">
                            <div style={{
                                backgroundColor: "white", borderRadius: "20px",
                                padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.06)"
                            }}>
                                <h5 className="fw-bold mb-3" style={{ color: "#1e3c72" }}>
                                    🛍️ Recent Orders
                                </h5>
                                {orders.length === 0 ? (
                                    <p className="text-muted text-center">No orders yet</p>
                                ) : (
                                    orders.slice(0, 5).map((order, i) => (
                                        <div key={i}
                                            className="d-flex justify-content-between align-items-center mb-3 pb-2"
                                            style={{ borderBottom: "1px solid #f1f5f9" }}>
                                            <div>
                                                <p className="mb-0 fw-semibold small">{order.productName}</p>
                                                <p className="mb-0 text-muted" style={{ fontSize: "12px" }}>
                                                    {order.user?.name} · {order.invoiceNumber}
                                                </p>
                                            </div>
                                            <div className="text-end">
                                                <p className="mb-0 fw-bold" style={{ color: "#4f46e5" }}>
                                                    Rs. {order.productPrice}
                                                </p>
                                                <span style={{
                                                    fontSize: "11px", padding: "2px 8px", borderRadius: "10px",
                                                    backgroundColor:
                                                        order.status === "PAID" ? "#dcfce7" :
                                                        order.status === "PENDING" ? "#fef9c3" :
                                                        order.status === "DELIVERED" ? "#dbeafe" : "#fee2e2",
                                                    color:
                                                        order.status === "PAID" ? "#16a34a" :
                                                        order.status === "PENDING" ? "#ca8a04" :
                                                        order.status === "DELIVERED" ? "#1d4ed8" : "#dc2626"
                                                }}>
                                                    {order.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <button className="btn w-100 mt-2"
                                    style={{ backgroundColor: "#f1f5f9", borderRadius: "15px", border: "none", color: "#1e3c72", fontWeight: "600" }}
                                    onClick={() => setActiveTab("orders")}>
                                    View All Orders →
                                </button>
                            </div>
                        </div>

                        {/* ✅ Stock Alert Preview */}
                        {stockAlerts.length > 0 && (
                            <div className="col-12">
                                <div style={{
                                    backgroundColor: "white", borderRadius: "20px",
                                    padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
                                    border: "1px solid #fee2e2"
                                }}>
                                    <h5 className="fw-bold mb-3" style={{ color: "#dc2626" }}>
                                        ⚠️ Low Stock Warning
                                    </h5>
                                    <div className="row g-3">
                                        {stockAlerts.slice(0, 4).map((p, i) => (
                                            <div className="col-md-3 col-6" key={i}>
                                                <div style={{
                                                    backgroundColor: "#fff7ed", borderRadius: "14px",
                                                    padding: "14px", textAlign: "center"
                                                }}>
                                                    <p className="fw-bold mb-1 small">{p.name}</p>
                                                    <span style={{
                                                        fontSize: "11px", padding: "3px 10px", borderRadius: "10px",
                                                        backgroundColor: p.quantity === 0 ? "#fee2e2" : "#fef9c3",
                                                        color: p.quantity === 0 ? "#dc2626" : "#ca8a04",
                                                        fontWeight: "600"
                                                    }}>
                                                        {p.quantity === 0 ? "❌ Out of Stock" : `⚠️ ${p.quantity} left`}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <button className="btn w-100 mt-3"
                                        style={{ backgroundColor: "#fee2e2", borderRadius: "15px", border: "none", color: "#dc2626", fontWeight: "600" }}
                                        onClick={() => setActiveTab("stock")}>
                                        View All Stock Alerts →
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ===== PRODUCTS TAB ===== */}
                {activeTab === "products" && (
                    <div style={{
                        backgroundColor: "white", borderRadius: "20px",
                        padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.06)"
                    }}>
                        <h5 className="fw-bold mb-4" style={{ color: "#1e3c72" }}>
                            📦 All Products ({totalProducts})
                        </h5>
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead style={{ backgroundColor: "#f8fafc" }}>
                                    <tr>
                                        <th className="text-muted fw-semibold">Image</th>
                                        <th className="text-muted fw-semibold">Name</th>
                                        <th className="text-muted fw-semibold">Category</th>
                                        <th className="text-muted fw-semibold">Price</th>
                                        <th className="text-muted fw-semibold">Qty</th>
                                        <th className="text-muted fw-semibold">Status</th>
                                        <th className="text-muted fw-semibold">Seller</th>
                                        <th className="text-muted fw-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map(p => (
                                        <tr key={p.id}>
                                            <td>
                                                {p.image ? (
                                                    <img src={`data:image/jpeg;base64,${p.image}`} alt={p.name}
                                                        style={{ width: "45px", height: "45px", objectFit: "contain", borderRadius: "8px" }} />
                                                ) : (
                                                    <div style={{
                                                        width: "45px", height: "45px",
                                                        backgroundColor: "#f1f5f9", borderRadius: "8px",
                                                        display: "flex", alignItems: "center", justifyContent: "center"
                                                    }}>📦</div>
                                                )}
                                            </td>
                                            <td className="fw-semibold">{p.name}</td>
                                            <td className="text-muted">{p.category?.name}</td>
                                            <td className="fw-bold" style={{ color: "#4f46e5" }}>
                                                Rs. {p.price}
                                            </td>
                                            <td>
                                                <span style={{
                                                    fontWeight: "700",
                                                    color: p.quantity === 0 ? "#dc2626" : p.quantity <= 5 ? "#ca8a04" : "#16a34a"
                                                }}>
                                                    {p.quantity}
                                                    {p.quantity <= 5 && p.quantity > 0 && " ⚠️"}
                                                    {p.quantity === 0 && " ❌"}
                                                </span>
                                            </td>
                                            <td>
                                                <span style={{
                                                    fontSize: "12px", padding: "3px 10px", borderRadius: "10px",
                                                    backgroundColor: p.inStock ? "#dcfce7" : "#fee2e2",
                                                    color: p.inStock ? "#16a34a" : "#dc2626"
                                                }}>
                                                    {p.inStock ? "In Stock" : "Out of Stock"}
                                                </span>
                                            </td>
                                            <td className="text-muted small">
                                                {p.seller?.username || "N/A"}
                                            </td>
                                            <td>
                                                <div className="d-flex gap-2">
                                                    <button className="btn btn-sm btn-outline-primary"
                                                        style={{ borderRadius: "10px" }}
                                                        onClick={() => navigate(`/edit/${p.id}`)}>
                                                        Edit
                                                    </button>
                                                    <button className="btn btn-sm btn-outline-danger"
                                                        style={{ borderRadius: "10px" }}
                                                        onClick={() => handleDeleteProduct(p.id)}>
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ===== USERS TAB ===== */}
                {activeTab === "users" && (
                    <div style={{
                        backgroundColor: "white", borderRadius: "20px",
                        padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.06)"
                    }}>
                        <h5 className="fw-bold mb-4" style={{ color: "#1e3c72" }}>
                            👥 All Users ({users.length})
                        </h5>
                        {users.length === 0 ? (
                            <p className="text-muted text-center">No users data available</p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover">
                                    <thead style={{ backgroundColor: "#f8fafc" }}>
                                        <tr>
                                            <th className="text-muted fw-semibold">ID</th>
                                            <th className="text-muted fw-semibold">Name</th>
                                            <th className="text-muted fw-semibold">Username</th>
                                            <th className="text-muted fw-semibold">Email</th>
                                            <th className="text-muted fw-semibold">Role</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u.id}>
                                                <td className="text-muted">{u.id}</td>
                                                <td className="fw-semibold">{u.name}</td>
                                                <td>@{u.username}</td>
                                                <td className="text-muted">{u.email}</td>
                                                <td>
                                                    <span style={{
                                                        fontSize: "12px", padding: "3px 12px", borderRadius: "10px",
                                                        backgroundColor:
                                                            u.userType === "admin" ? "#fef3c7" :
                                                            u.userType === "seller" ? "#dbeafe" : "#f3e8ff",
                                                        color:
                                                            u.userType === "admin" ? "#d97706" :
                                                            u.userType === "seller" ? "#1d4ed8" : "#7c3aed"
                                                    }}>
                                                        {u.userType === "admin" && "👑 "}
                                                        {u.userType === "seller" && "🏪 "}
                                                        {u.userType === "customer" && "👤 "}
                                                        {u.userType}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* ===== ORDERS TAB ===== */}
                {activeTab === "orders" && (
                    <div style={{
                        backgroundColor: "white", borderRadius: "20px",
                        padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.06)"
                    }}>
                        <h5 className="fw-bold mb-4" style={{ color: "#1e3c72" }}>
                            🛍️ All Orders ({orders.length})
                        </h5>
                        {orders.length === 0 ? (
                            <p className="text-muted text-center">No orders yet</p>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover">
                                    <thead style={{ backgroundColor: "#f8fafc" }}>
                                        <tr>
                                            <th className="text-muted fw-semibold">Invoice</th>
                                            <th className="text-muted fw-semibold">Customer</th>
                                            <th className="text-muted fw-semibold">Product</th>
                                            <th className="text-muted fw-semibold">Price</th>
                                            <th className="text-muted fw-semibold">Payment</th>
                                            <th className="text-muted fw-semibold">Date</th>
                                            <th className="text-muted fw-semibold">Status</th>
                                            <th className="text-muted fw-semibold">Update</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map((order) => (
                                            <tr key={order.id}>
                                                <td style={{ fontSize: "12px", fontFamily: "monospace" }}>
                                                    {order.invoiceNumber}
                                                </td>
                                                <td className="fw-semibold small">
                                                    {order.user?.name || "N/A"}
                                                </td>
                                                <td>{order.productName}</td>
                                                <td className="fw-bold" style={{ color: "#4f46e5" }}>
                                                    Rs. {order.productPrice}
                                                </td>
                                                <td>
                                                    <span style={{
                                                        fontSize: "12px", padding: "2px 8px",
                                                        borderRadius: "10px",
                                                        backgroundColor: "#eef2ff", color: "#4f46e5"
                                                    }}>
                                                        {order.paymentMethod === "CARD" && "💳 "}
                                                        {order.paymentMethod === "UPI" && "📱 "}
                                                        {order.paymentMethod === "COD" && "💵 "}
                                                        {order.paymentMethod}
                                                    </span>
                                                </td>
                                                <td className="text-muted small">
                                                    {new Date(order.orderDate).toLocaleDateString('en-IN')}
                                                </td>
                                                <td>
                                                    <span style={{
                                                        fontSize: "12px", padding: "3px 10px",
                                                        borderRadius: "10px", fontWeight: "600",
                                                        backgroundColor:
                                                            order.status === "PAID" ? "#dcfce7" :
                                                            order.status === "PENDING" ? "#fef9c3" :
                                                            order.status === "DELIVERED" ? "#dbeafe" : "#fee2e2",
                                                        color:
                                                            order.status === "PAID" ? "#16a34a" :
                                                            order.status === "PENDING" ? "#ca8a04" :
                                                            order.status === "DELIVERED" ? "#1d4ed8" : "#dc2626"
                                                    }}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <select
                                                        className="form-select form-select-sm"
                                                        style={{ borderRadius: "10px", fontSize: "12px" }}
                                                        value={order.status}
                                                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                                                    >
                                                        <option value="PAID">PAID</option>
                                                        <option value="PENDING">PENDING</option>
                                                        <option value="DELIVERED">DELIVERED</option>
                                                        <option value="CANCELLED">CANCELLED</option>
                                                    </select>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* ===== STOCK ALERTS TAB ===== */}
                {activeTab === "stock" && (
                    <div style={{
                        backgroundColor: "white", borderRadius: "20px",
                        padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.06)"
                    }}>
                        <h5 className="fw-bold mb-4" style={{ color: "#dc2626" }}>
                            ⚠️ Low Stock Alerts ({stockAlerts.length})
                        </h5>

                        {stockAlerts.length === 0 ? (
                            <div className="text-center p-4">
                                <div style={{ fontSize: "50px" }}>✅</div>
                                <p className="text-muted mt-3 fw-semibold">
                                    All products are well stocked!
                                </p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover">
                                    <thead style={{ backgroundColor: "#fff7ed" }}>
                                        <tr>
                                            <th className="fw-semibold" style={{ color: "#9a3412" }}>Product</th>
                                            <th className="fw-semibold" style={{ color: "#9a3412" }}>Category</th>
                                            <th className="fw-semibold" style={{ color: "#9a3412" }}>Seller</th>
                                            <th className="fw-semibold" style={{ color: "#9a3412" }}>Price</th>
                                            <th className="fw-semibold" style={{ color: "#9a3412" }}>Quantity</th>
                                            <th className="fw-semibold" style={{ color: "#9a3412" }}>Alert</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stockAlerts.map((p) => (
                                            <tr key={p.id}>
                                                <td className="fw-semibold">{p.name}</td>
                                                <td className="text-muted">{p.category?.name}</td>
                                                <td className="text-muted small">
                                                    {p.seller?.username || "N/A"}
                                                </td>
                                                <td className="fw-bold" style={{ color: "#4f46e5" }}>
                                                    Rs. {p.price}
                                                </td>
                                                <td>
                                                    <span style={{
                                                        fontWeight: "700", fontSize: "16px",
                                                        color: p.quantity === 0 ? "#dc2626" : "#ca8a04"
                                                    }}>
                                                        {p.quantity}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span style={{
                                                        fontSize: "12px", padding: "4px 12px",
                                                        borderRadius: "20px", fontWeight: "600",
                                                        backgroundColor: p.quantity === 0 ? "#fee2e2" : "#fef9c3",
                                                        color: p.quantity === 0 ? "#dc2626" : "#ca8a04"
                                                    }}>
                                                        {p.quantity === 0 ? "❌ Out of Stock" : `⚠️ Only ${p.quantity} left`}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

            </div>
        </div>
    );
}

export default AdminDashboard;