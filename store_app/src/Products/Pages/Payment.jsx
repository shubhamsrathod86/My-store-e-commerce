import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

function Payment() {

    const navigate = useNavigate();
    const location = useLocation();
    const { cartItems = [], totalAmount = 0 } = location.state || {};

    const [paymentMethod, setPaymentMethod] = useState("card");
    const [loading, setLoading] = useState(false);
    const [cardNumber, setCardNumber] = useState("");
    const [cardName, setCardName] = useState("");
    const [expiry, setExpiry] = useState("");
    const [cvv, setCvv] = useState("");
    const [upiId, setUpiId] = useState("");

    const formatCardNumber = (value) =>
        value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);

    const formatExpiry = (value) =>
        value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').slice(0, 5);

    const handlePayment = async (e) => {
        e.preventDefault();

        if (paymentMethod === "card") {
            if (!cardNumber || !cardName || !expiry || !cvv) {
                toast.error("Please fill all card details."); return;
            }
            if (cardNumber.replace(/\s/g, '').length < 16) {
                toast.error("Please enter a valid 16-digit card number."); return;
            }
            if (cvv.length < 3) {
                toast.error("Please enter a valid CVV."); return;
            }
        }

        if (paymentMethod === "upi") {
            if (!upiId || !upiId.includes("@")) {
                toast.error("Please enter a valid UPI ID."); return;
            }
        }

        setLoading(true);

        const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
        const token = loginInfo?.token;

        // ✅ Generate invoice number once
        const invoiceNumber = "INV-" + Math.floor(100000 + Math.random() * 900000);

        // ✅ Save order to backend
        try {
            await axios.post(
                "http://localhost:8080/placeorder",
                {
                    cartItems,
                    paymentMethod: paymentMethod.toUpperCase(),
                    invoiceNumber
                },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
        } catch (err) {
            console.error("Order save error:", err);
            toast.error("Failed to save order. Please try again.");
            setLoading(false);
            return;
        }

        setTimeout(() => {
            setLoading(false);

            const invoiceData = {
                invoiceNumber,
                date: new Date().toLocaleDateString('en-IN'),
                time: new Date().toLocaleTimeString('en-IN'),
                paymentMethod: paymentMethod.toUpperCase(),
                cartItems,
                totalAmount,
                customerName: loginInfo?.name || "Customer"
            };

            localStorage.removeItem("cartItems");
            navigate("/invoice", { state: { invoiceData } });

        }, 2000);
    };

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #eef2ff, #e0f2fe, #f0f9ff)",
            padding: "60px 20px"
        }}>
            <div className="container">

                <h2 className="text-center fw-bold mb-5" style={{ color: "#1e3c72" }}>Payment</h2>

                <div className="row justify-content-center g-4">

                    {/* ORDER SUMMARY */}
                    <div className="col-md-4">
                        <div style={{
                            backgroundColor: "white", borderRadius: "20px",
                            boxShadow: "0 15px 40px rgba(0,0,0,0.08)", padding: "30px"
                        }}>
                            <h5 className="fw-bold mb-4" style={{ color: "#1e3c72" }}>Order Summary</h5>

                            {cartItems.map((item, index) => (
                                <div key={index} className="d-flex justify-content-between mb-2">
                                    <span className="text-muted small">{item.name}</span>
                                    <strong className="small">Rs. {item.price}</strong>
                                </div>
                            ))}

                            <hr />
                            <div className="d-flex justify-content-between">
                                <span className="fw-bold fs-5">Total</span>
                                <strong style={{ color: "#4f46e5", fontSize: "18px" }}>
                                    Rs. {totalAmount}
                                </strong>
                            </div>
                        </div>
                    </div>

                    {/* PAYMENT FORM */}
                    <div className="col-md-6">
                        <div style={{
                            backgroundColor: "white", borderRadius: "20px",
                            boxShadow: "0 15px 40px rgba(0,0,0,0.08)", padding: "30px"
                        }}>
                            <h5 className="fw-bold mb-4" style={{ color: "#1e3c72" }}>
                                Select Payment Method
                            </h5>

                            {/* METHOD TABS */}
                            <div className="d-flex gap-2 mb-4">
                                {["card", "upi", "cod"].map((method) => (
                                    <button
                                        key={method}
                                        onClick={() => setPaymentMethod(method)}
                                        className="btn fw-semibold"
                                        style={{
                                            flex: 1, borderRadius: "15px",
                                            backgroundColor: paymentMethod === method ? "#1e3c72" : "#f1f5f9",
                                            color: paymentMethod === method ? "white" : "#334155",
                                            border: "none", padding: "10px", transition: "0.3s"
                                        }}
                                    >
                                        {method === "card" && "💳 Card"}
                                        {method === "upi" && "📱 UPI"}
                                        {method === "cod" && "💵 COD"}
                                    </button>
                                ))}
                            </div>

                            <form onSubmit={handlePayment}>

                                {paymentMethod === "card" && (
                                    <div>
                                        <div className="mb-3">
                                            <label className="fw-semibold text-dark mb-1">Card Number</label>
                                            <input type="text" className="form-control rounded-3"
                                                placeholder="1234 5678 9012 3456"
                                                value={cardNumber}
                                                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                                maxLength={19} />
                                        </div>
                                        <div className="mb-3">
                                            <label className="fw-semibold text-dark mb-1">Cardholder Name</label>
                                            <input type="text" className="form-control rounded-3"
                                                placeholder="Name on card" value={cardName}
                                                onChange={(e) => setCardName(e.target.value)} />
                                        </div>
                                        <div className="row">
                                            <div className="col-6 mb-3">
                                                <label className="fw-semibold text-dark mb-1">Expiry Date</label>
                                                <input type="text" className="form-control rounded-3"
                                                    placeholder="MM/YY" value={expiry}
                                                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                                                    maxLength={5} />
                                            </div>
                                            <div className="col-6 mb-3">
                                                <label className="fw-semibold text-dark mb-1">CVV</label>
                                                <input type="password" className="form-control rounded-3"
                                                    placeholder="•••" value={cvv}
                                                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                                                    maxLength={3} />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {paymentMethod === "upi" && (
                                    <div className="mb-3">
                                        <label className="fw-semibold text-dark mb-1">UPI ID</label>
                                        <input type="text" className="form-control rounded-3"
                                            placeholder="yourname@upi" value={upiId}
                                            onChange={(e) => setUpiId(e.target.value)} />
                                        <small className="text-muted">e.g. name@okaxis, name@paytm</small>
                                    </div>
                                )}

                                {paymentMethod === "cod" && (
                                    <div className="text-center p-4 mb-3" style={{
                                        backgroundColor: "#f8fafc", borderRadius: "15px",
                                        border: "2px dashed #e2e8f0"
                                    }}>
                                        <div style={{ fontSize: "40px" }}>💵</div>
                                        <p className="fw-semibold mt-2 mb-1" style={{ color: "#1e3c72" }}>
                                            Pay Rs. {totalAmount} on delivery
                                        </p>
                                        <small className="text-muted">
                                            Payment will be collected at your doorstep
                                        </small>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn w-100 fw-semibold py-3 mt-2"
                                    style={{
                                        background: loading ? "#94a3b8" : "linear-gradient(135deg, #1e3c72, #4e73df)",
                                        color: "white", borderRadius: "30px",
                                        border: "none", fontSize: "16px"
                                    }}
                                >
                                    {loading ? (
                                        <><span className="spinner-border spinner-border-sm me-2"></span>Processing...</>
                                    ) : (
                                        paymentMethod === "cod"
                                            ? `Confirm Order — Rs. ${totalAmount}`
                                            : `Pay Rs. ${totalAmount}`
                                    )}
                                </button>

                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Payment;