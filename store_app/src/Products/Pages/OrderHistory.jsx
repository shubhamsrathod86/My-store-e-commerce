import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function OrderHistory() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const getToken = () => {
        return JSON.parse(localStorage.getItem("loginInfo"))?.token || null;
    };

    useEffect(() => {
        const token = getToken();
        if (!token) { navigate('/login'); return; }

        axios.get("http://localhost:8080/myorders", {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => setOrders(res.data))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }, [navigate]);

    const getStatusStyle = (status) => {
        switch (status) {
            case "PAID":
                return { backgroundColor: "#dcfce7", color: "#16a34a" };
            case "PENDING":
                return { backgroundColor: "#fef9c3", color: "#ca8a04" };
            case "DELIVERED":
                return { backgroundColor: "#dbeafe", color: "#1d4ed8" };
            case "CANCELLED":
                return { backgroundColor: "#fee2e2", color: "#dc2626" };
            default:
                return { backgroundColor: "#f1f5f9", color: "#64748b" };
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "PAID": return "✅";
            case "PENDING": return "⏳";
            case "DELIVERED": return "📦";
            case "CANCELLED": return "❌";
            default: return "❓";
        }
    };

    const getPaymentIcon = (method) => {
        switch (method) {
            case "CARD": return "💳";
            case "UPI": return "📱";
            case "COD": return "💵";
            default: return "💰";
        }
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: "90vh" }}>
                <div className="spinner-border text-primary"></div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #eef2ff, #e0f2fe, #f0f9ff)",
            padding: "60px 20px"
        }}>
            <div className="container">

                <h2 className="text-center fw-bold mb-2" style={{ color: "#1e3c72" }}>
                    My Orders
                </h2>
                <p className="text-center text-muted mb-5">
                    Track all your orders and their status
                </p>

                {orders.length === 0 ? (
                    <div className="text-center p-5" style={{
                        backgroundColor: "white", borderRadius: "20px",
                        boxShadow: "0 15px 40px rgba(0,0,0,0.08)"
                    }}>
                        <div style={{ fontSize: "60px" }}>📦</div>
                        <h5 className="text-muted mt-3">No orders yet</h5>
                        <button
                            className="btn mt-3 fw-semibold px-4"
                            style={{
                                backgroundColor: "#1e3c72", color: "white",
                                borderRadius: "25px", border: "none"
                            }}
                            onClick={() => navigate('/view')}
                        >
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    <div>
                        {/* STATS */}
                        <div className="row g-3 mb-4">
                            {[
                                { label: "Total Orders", value: orders.length, color: "#4f46e5", icon: "🛍️" },
                                { label: "Paid", value: orders.filter(o => o.status === "PAID").length, color: "#16a34a", icon: "✅" },
                                { label: "Pending", value: orders.filter(o => o.status === "PENDING").length, color: "#ca8a04", icon: "⏳" },
                                { label: "Delivered", value: orders.filter(o => o.status === "DELIVERED").length, color: "#1d4ed8", icon: "📦" },
                            ].map((stat, i) => (
                                <div className="col-6 col-md-3" key={i}>
                                    <div className="text-center p-3" style={{
                                        backgroundColor: "white", borderRadius: "16px",
                                        boxShadow: "0 8px 25px rgba(0,0,0,0.06)"
                                    }}>
                                        <div style={{ fontSize: "24px" }}>{stat.icon}</div>
                                        <div style={{ fontSize: "26px", fontWeight: "700", color: stat.color }}>
                                            {stat.value}
                                        </div>
                                        <div className="text-muted small">{stat.label}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* ORDER LIST */}
                        <div style={{
                            backgroundColor: "white", borderRadius: "20px",
                            boxShadow: "0 15px 40px rgba(0,0,0,0.08)",
                            overflow: "hidden"
                        }}>
                            <div className="table-responsive">
                                <table className="table table-hover mb-0">
                                    <thead style={{ backgroundColor: "#f8fafc" }}>
                                        <tr>
                                            <th className="text-muted fw-semibold p-3">Invoice</th>
                                            <th className="text-muted fw-semibold p-3">Product</th>
                                            <th className="text-muted fw-semibold p-3">Price</th>
                                            <th className="text-muted fw-semibold p-3">Payment</th>
                                            <th className="text-muted fw-semibold p-3">Date</th>
                                            <th className="text-muted fw-semibold p-3">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map((order, index) => (
                                            <tr key={index}>
                                                <td className="p-3">
                                                    <span style={{
                                                        fontSize: "12px", color: "#64748b",
                                                        fontFamily: "monospace"
                                                    }}>
                                                        {order.invoiceNumber}
                                                    </span>
                                                </td>
                                                <td className="p-3 fw-semibold">{order.productName}</td>
                                                <td className="p-3 fw-bold" style={{ color: "#4f46e5" }}>
                                                    Rs. {order.productPrice}
                                                </td>
                                                <td className="p-3">
                                                    <span style={{
                                                        fontSize: "13px", padding: "3px 10px",
                                                        borderRadius: "10px",
                                                        backgroundColor: "#eef2ff", color: "#4f46e5"
                                                    }}>
                                                        {getPaymentIcon(order.paymentMethod)} {order.paymentMethod}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-muted small">
                                                    {new Date(order.orderDate).toLocaleDateString('en-IN')}
                                                </td>
                                                <td className="p-3">
                                                    <span style={{
                                                        fontSize: "12px", padding: "4px 12px",
                                                        borderRadius: "20px", fontWeight: "600",
                                                        ...getStatusStyle(order.status)
                                                    }}>
                                                        {getStatusIcon(order.status)} {order.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default OrderHistory;