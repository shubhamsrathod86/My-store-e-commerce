import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function Invoice() {

    const location = useLocation();
    const navigate = useNavigate();
    const { invoiceData } = location.state || {};

    if (!invoiceData) {
        navigate('/dashboard');
        return null;
    }

    return (
        <>
            {/* ✅ Print styles — hides buttons when printing */}
            <style>{`
                @media print {
                    .no-print { display: none !important; }
                    body { margin: 0; }
                    #invoice-box {
                        box-shadow: none !important;
                        border-radius: 0 !important;
                    }
                }
            `}</style>

            <div style={{
                minHeight: "100vh",
                background: "#f1f5f9",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px 20px"
            }}>

                {/* ✅ Invoice Box Only */}
                <div
                    id="invoice-box"
                    style={{
                        width: "100%",
                        maxWidth: "680px",
                        backgroundColor: "white",
                        borderRadius: "16px",
                        boxShadow: "0 20px 60px rgba(0,0,0,0.12)",
                        overflow: "hidden"
                    }}
                >

                    {/* HEADER */}
                    <div style={{
                        background: "linear-gradient(135deg, #1e3c72, #4e73df)",
                        padding: "32px 40px",
                        color: "white",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                    }}>
                        <div>
                            <h4 className="fw-bold mb-1">🛍️ My Store</h4>
                            <p className="mb-0" style={{ opacity: 0.8, fontSize: "14px" }}>
                                Thank you for your purchase!
                            </p>
                        </div>
                        <div className="text-end">
                            <p className="mb-0 fw-bold">INVOICE</p>
                            <p className="mb-0" style={{ opacity: 0.8, fontSize: "13px" }}>
                                #{invoiceData.invoiceNumber}
                            </p>
                        </div>
                    </div>

                    {/* BODY */}
                    <div style={{ padding: "32px 40px" }}>

                        {/* Customer + Date */}
                        <div style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: "24px"
                        }}>
                            <div>
                                <p style={{ color: "#94a3b8", fontSize: "12px", marginBottom: "4px" }}>
                                    BILLED TO
                                </p>
                                <p style={{ fontWeight: "700", fontSize: "16px", marginBottom: 0 }}>
                                    {invoiceData.customerName}
                                </p>
                            </div>
                            <div className="text-end">
                                <p style={{ color: "#94a3b8", fontSize: "12px", marginBottom: "4px" }}>
                                    DATE
                                </p>
                                <p style={{ fontWeight: "600", marginBottom: "2px" }}>
                                    {invoiceData.date}
                                </p>
                                <p style={{ color: "#94a3b8", fontSize: "12px", marginBottom: 0 }}>
                                    {invoiceData.time}
                                </p>
                            </div>
                        </div>

                        {/* Payment + Status */}
                        <div style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: "28px"
                        }}>
                            <div>
                                <p style={{ color: "#94a3b8", fontSize: "12px", marginBottom: "6px" }}>
                                    PAYMENT METHOD
                                </p>
                                <span style={{
                                    backgroundColor: "#eef2ff",
                                    color: "#4f46e5",
                                    borderRadius: "20px",
                                    padding: "4px 14px",
                                    fontSize: "13px",
                                    fontWeight: "600"
                                }}>
                                    {invoiceData.paymentMethod === "CARD" && "💳 "}
                                    {invoiceData.paymentMethod === "UPI" && "📱 "}
                                    {invoiceData.paymentMethod === "COD" && "💵 "}
                                    {invoiceData.paymentMethod}
                                </span>
                            </div>
                            <div className="text-end">
                                <p style={{ color: "#94a3b8", fontSize: "12px", marginBottom: "6px" }}>
                                    STATUS
                                </p>
                                <span style={{
                                    backgroundColor: invoiceData.paymentMethod === "COD" ? "#fef9c3" : "#dcfce7",
                                    color: invoiceData.paymentMethod === "COD" ? "#ca8a04" : "#16a34a",
                                    borderRadius: "20px",
                                    padding: "4px 14px",
                                    fontSize: "13px",
                                    fontWeight: "600"
                                }}>
                                    {invoiceData.paymentMethod === "COD" ? "⏳ Payment Pending" : "✅ Paid"}
                                </span>
                            </div>
                        </div>

                        {/* Divider */}
                        <hr style={{ borderColor: "#f1f5f9", marginBottom: "20px" }} />

                        {/* Items */}
                        <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "20px" }}>
                            <thead>
                                <tr style={{ borderBottom: "2px solid #f1f5f9" }}>
                                    <th style={{ padding: "10px 0", color: "#94a3b8", fontSize: "12px", fontWeight: "600", textAlign: "left" }}>#</th>
                                    <th style={{ padding: "10px 0", color: "#94a3b8", fontSize: "12px", fontWeight: "600", textAlign: "left" }}>PRODUCT</th>
                                    <th style={{ padding: "10px 0", color: "#94a3b8", fontSize: "12px", fontWeight: "600", textAlign: "right" }}>PRICE</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoiceData.cartItems.map((item, index) => (
                                    <tr key={index} style={{ borderBottom: "1px solid #f8fafc" }}>
                                        <td style={{ padding: "12px 0", color: "#94a3b8", fontSize: "14px" }}>
                                            {index + 1}
                                        </td>
                                        <td style={{ padding: "12px 0", fontWeight: "600", fontSize: "14px" }}>
                                            {item.name}
                                        </td>
                                        <td style={{ padding: "12px 0", fontWeight: "600", fontSize: "14px", textAlign: "right" }}>
                                            Rs. {item.price}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Total */}
                        <div style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            marginBottom: "20px"
                        }}>
                            <div style={{
                                backgroundColor: "#f8fafc",
                                borderRadius: "12px",
                                padding: "16px 24px",
                                minWidth: "250px"
                            }}>
                                <div style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center"
                                }}>
                                    <span style={{ fontWeight: "700", fontSize: "16px" }}>
                                        Total Paid
                                    </span>
                                    <span style={{
                                        fontWeight: "800",
                                        fontSize: "20px",
                                        color: "#4f46e5"
                                    }}>
                                        Rs. {invoiceData.totalAmount}
                                    </span>
                                </div>

                                {/* COD Note */}
                                {invoiceData.paymentMethod === "COD" && (
                                    <p style={{
                                        color: "#ca8a04",
                                        fontSize: "12px",
                                        marginTop: "8px",
                                        marginBottom: 0
                                    }}>
                                        ⚠️ Pay Rs. {invoiceData.totalAmount} at delivery
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Footer */}
                        <div style={{
                            textAlign: "center",
                            padding: "16px",
                            backgroundColor: "#f8fafc",
                            borderRadius: "12px"
                        }}>
                            <p style={{ marginBottom: "2px", fontSize: "13px", color: "#64748b" }}>
                                Thank you for shopping at <strong>My Store</strong>! 🎉
                            </p>
                            <p style={{ marginBottom: 0, fontSize: "12px", color: "#94a3b8" }}>
                                support@mystore.com
                            </p>
                        </div>

                    </div>
                </div>

                {/* ✅ Buttons outside invoice — hidden on print */}
                <div className="no-print d-flex gap-3 mt-4">
                    <button
                        onClick={() => window.print()}
                        style={{
                            background: "linear-gradient(135deg, #1e3c72, #4e73df)",
                            color: "white",
                            borderRadius: "25px",
                            border: "none",
                            padding: "10px 28px",
                            fontWeight: "600",
                            cursor: "pointer"
                        }}
                    >
                        🖨️ Print Invoice
                    </button>

                    <button
                        onClick={() => navigate('/dashboard')}
                        style={{
                            backgroundColor: "white",
                            color: "#1e3c72",
                            borderRadius: "25px",
                            border: "2px solid #1e3c72",
                            padding: "10px 28px",
                            fontWeight: "600",
                            cursor: "pointer"
                        }}
                    >
                        🏠 Back to Dashboard
                    </button>
                </div>

            </div>
        </>
    );
}

export default Invoice;