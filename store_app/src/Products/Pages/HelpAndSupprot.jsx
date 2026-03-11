import React, { useState } from 'react';

function HelpSupport() {

    const [activeTab, setActiveTab] = useState("faq");
    const [openFaq, setOpenFaq] = useState(null);
    const [formData, setFormData] = useState({
        name: "", email: "", subject: "", message: ""
    });
    const [submitted, setSubmitted] = useState(false);

    const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));

    // ✅ Pre-fill name and email if logged in
    React.useEffect(() => {
        if (loginInfo) {
            setFormData(prev => ({
                ...prev,
                name: loginInfo.name || "",
                email: ""
            }));
        }
    }, []);

    const faqs = [
        {
            question: "How do I create an account?",
            answer: "Click on 'Register' on the login page. Fill in your name, username, email, password and select your user type (Seller or Customer)."
        },
        {
            question: "How do I add a product?",
            answer: "Login as a Seller, then click 'Add Product' in the navigation bar. Fill in all product details and upload an image."
        },
        {
            question: "How do I buy a product?",
            answer: "Login as a Customer, browse products, click 'Add to Cart' or 'Buy Now'. Go to Cart and click 'Proceed to Payment' to complete your purchase."
        },
        {
            question: "What payment methods are available?",
            answer: "We support Credit/Debit Card, UPI, and Cash on Delivery (COD)."
        },
        {
            question: "How do I track my order?",
            answer: "After purchase you will receive an invoice. For COD orders, payment status will show as 'Payment Pending' until delivery."
        },
        {
            question: "Can I update or delete my product?",
            answer: "Yes! Login as Seller, go to View Products, and click Edit or Delete on any of your products."
        },
        {
            question: "How do I compare products?",
            answer: "Go to 'Compare Products' from the navigation. Select any two products from the dropdowns to see a side-by-side comparison."
        },
        {
            question: "I forgot my password. What should I do?",
            answer: "Currently password reset is not available. Please contact support at support@mystore.com for assistance."
        },
        {
            question: "How do I remove items from cart?",
            answer: "Go to Cart page and click the 'Remove' button on any product you want to remove."
        },
        {
            question: "Why is a product showing Out of Stock?",
            answer: "The product quantity has reached zero. Please check back later or contact the seller."
        }
    ];

    const handleFormChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.subject || !formData.message) {
            alert("Please fill all fields.");
            return;
        }
        // ✅ Simulate form submission
        setSubmitted(true);
        setFormData({ name: "", email: "", subject: "", message: "" });
    };

    const tabStyle = (tab) => ({
        padding: "10px 24px",
        borderRadius: "25px",
        border: "none",
        fontWeight: "600",
        cursor: "pointer",
        transition: "0.3s",
        backgroundColor: activeTab === tab ? "#1e3c72" : "#f1f5f9",
        color: activeTab === tab ? "white" : "#334155"
    });

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #eef2ff, #e0f2fe, #f0f9ff)",
            padding: "60px 20px"
        }}>
            <div className="container">

                {/* HERO */}
                <div className="text-center mb-5">
                    <h2 className="fw-bold" style={{ color: "#1e3c72" }}>
                        Help & Support
                    </h2>
                    <p className="text-muted">
                        We are here to help! Browse FAQs or contact us directly.
                    </p>
                </div>

                {/* QUICK CONTACT CARDS */}
                <div className="row g-3 mb-5 justify-content-center">
                    {[
                        { icon: "📧", title: "Email Us", value: "support@mystore.com", color: "#4f46e5" },
                        { icon: "📞", title: "Call Us", value: "+91 98765 43210", color: "#16a34a" },
                        { icon: "🕐", title: "Working Hours", value: "Mon-Sat 9AM - 6PM", color: "#d97706" }
                    ].map((card, i) => (
                        <div className="col-md-3" key={i}>
                            <div className="text-center p-4" style={{
                                backgroundColor: "white",
                                borderRadius: "20px",
                                boxShadow: "0 10px 30px rgba(0,0,0,0.06)"
                            }}>
                                <div style={{ fontSize: "32px" }}>{card.icon}</div>
                                <p className="fw-bold mb-1 mt-2" style={{ color: card.color }}>
                                    {card.title}
                                </p>
                                <p className="text-muted small mb-0">{card.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* TABS */}
                <div className="d-flex gap-2 mb-4 justify-content-center">
                    <button style={tabStyle("faq")} onClick={() => setActiveTab("faq")}>
                        ❓ FAQs
                    </button>
                    <button style={tabStyle("contact")} onClick={() => setActiveTab("contact")}>
                        📩 Contact Us
                    </button>
                </div>

                {/* FAQ TAB */}
                {activeTab === "faq" && (
                    <div className="row justify-content-center">
                        <div className="col-md-8">
                            {faqs.map((faq, index) => (
                                <div
                                    key={index}
                                    style={{
                                        backgroundColor: "white",
                                        borderRadius: "15px",
                                        marginBottom: "12px",
                                        boxShadow: "0 5px 20px rgba(0,0,0,0.05)",
                                        overflow: "hidden"
                                    }}
                                >
                                    {/* QUESTION */}
                                    <div
                                        className="d-flex justify-content-between align-items-center p-4"
                                        style={{ cursor: "pointer" }}
                                        onClick={() => setOpenFaq(openFaq === index ? null : index)}
                                    >
                                        <span className="fw-semibold" style={{ color: "#1e3c72" }}>
                                            {faq.question}
                                        </span>
                                        <span style={{
                                            fontSize: "20px",
                                            color: "#1e3c72",
                                            transition: "0.3s",
                                            transform: openFaq === index ? "rotate(45deg)" : "rotate(0)"
                                        }}>
                                            +
                                        </span>
                                    </div>

                                    {/* ANSWER */}
                                    {openFaq === index && (
                                        <div
                                            className="px-4 pb-4"
                                            style={{ color: "#64748b", borderTop: "1px solid #f1f5f9" }}
                                        >
                                            <p className="mb-0 mt-3">{faq.answer}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* CONTACT TAB */}
                {activeTab === "contact" && (
                    <div className="row justify-content-center">
                        <div className="col-md-7">
                            <div style={{
                                backgroundColor: "white",
                                borderRadius: "20px",
                                padding: "35px",
                                boxShadow: "0 15px 40px rgba(0,0,0,0.08)"
                            }}>

                                {submitted ? (
                                    <div className="text-center py-4">
                                        <div style={{ fontSize: "60px" }}>✅</div>
                                        <h5 className="fw-bold mt-3" style={{ color: "#16a34a" }}>
                                            Message Sent!
                                        </h5>
                                        <p className="text-muted">
                                            We will get back to you within 24 hours.
                                        </p>
                                        <button
                                            className="btn fw-semibold px-4"
                                            style={{
                                                backgroundColor: "#1e3c72",
                                                color: "white",
                                                borderRadius: "25px",
                                                border: "none"
                                            }}
                                            onClick={() => setSubmitted(false)}
                                        >
                                            Send Another Message
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <h5 className="fw-bold mb-4" style={{ color: "#1e3c72" }}>
                                            Send Us a Message
                                        </h5>

                                        <form onSubmit={handleSubmit}>
                                            <div className="row g-3 mb-3">
                                                <div className="col-md-6">
                                                    <label className="fw-semibold text-dark mb-1">Your Name</label>
                                                    <input
                                                        type="text"
                                                        name="name"
                                                        className="form-control rounded-3"
                                                        placeholder="Enter your name"
                                                        value={formData.name}
                                                        onChange={handleFormChange}
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="fw-semibold text-dark mb-1">Email</label>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        className="form-control rounded-3"
                                                        placeholder="Enter your email"
                                                        value={formData.email}
                                                        onChange={handleFormChange}
                                                    />
                                                </div>
                                            </div>

                                            <div className="mb-3">
                                                <label className="fw-semibold text-dark mb-1">Subject</label>
                                                <select
                                                    name="subject"
                                                    className="form-select rounded-3"
                                                    value={formData.subject}
                                                    onChange={handleFormChange}
                                                >
                                                    <option value="">Select a subject...</option>
                                                    <option value="order">Order Issue</option>
                                                    <option value="payment">Payment Issue</option>
                                                    <option value="product">Product Issue</option>
                                                    <option value="account">Account Issue</option>
                                                    <option value="other">Other</option>
                                                </select>
                                            </div>

                                            <div className="mb-4">
                                                <label className="fw-semibold text-dark mb-1">Message</label>
                                                <textarea
                                                    name="message"
                                                    className="form-control rounded-3"
                                                    rows={5}
                                                    placeholder="Describe your issue in detail..."
                                                    value={formData.message}
                                                    onChange={handleFormChange}
                                                />
                                            </div>

                                            <button
                                                type="submit"
                                                className="btn w-100 fw-semibold py-3"
                                                style={{
                                                    background: "linear-gradient(135deg, #1e3c72, #4e73df)",
                                                    color: "white",
                                                    borderRadius: "30px",
                                                    border: "none",
                                                    fontSize: "16px"
                                                }}
                                            >
                                                Send Message 📩
                                            </button>
                                        </form>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

export default HelpSupport;