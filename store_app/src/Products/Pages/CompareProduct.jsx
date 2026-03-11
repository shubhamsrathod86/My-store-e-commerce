import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function CompareProduct() {

    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [selected, setSelected] = useState([null, null]);
    const [loading, setLoading] = useState(true);

    const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
    const userType = loginInfo?.userType;
    const token = loginInfo?.token;

    useEffect(() => {
        axios.get("http://localhost:8080/getproducts")
            .then(res => setProducts(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    const handleSelect = (index, productId) => {
        const updated = [...selected];
        updated[index] = products.find(p => p.id === parseInt(productId)) || null;
        setSelected(updated);
    };

    const addToCart = (product) => {
        const existingCart = JSON.parse(localStorage.getItem("cartItems")) || [];
        localStorage.setItem("cartItems", JSON.stringify([...existingCart, product]));
        alert(`${product.name} added to cart!`);
    };
    const handleBuy = (product) => {
        navigate('/payment', {
            state: {
                cartItems: [product],
                totalAmount: product.price
            }
        });
    };

    // ✅ Fields to compare
    const compareFields = [
        { label: "Price", key: "price", format: (v) => `Rs. ${v}` },
        { label: "Category", key: "category", format: (v) => v?.name || "N/A" },
        { label: "Description", key: "description", format: (v) => v || "N/A" },
        { label: "Supplier", key: "supplier", format: (v) => v || "N/A" },
        { label: "Quantity", key: "quantity", format: (v) => v },
        { label: "In Stock", key: "inStock", format: (v) => v ? "✅ Yes" : "❌ No" },
    ];

    // ✅ Highlight better value
    const getBetter = (key) => {
        const a = selected[0];
        const b = selected[1];
        if (!a || !b) return null;
        if (key === "price") return a.price < b.price ? 0 : 1;
        if (key === "quantity") return a.quantity > b.quantity ? 0 : 1;
        if (key === "inStock") {
            if (a.inStock && !b.inStock) return 0;
            if (!a.inStock && b.inStock) return 1;
        }
        return null;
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
                    Compare Products
                </h2>
                <p className="text-center text-muted mb-5">
                    Select two products to compare side by side
                </p>

                {/* PRODUCT SELECTORS */}
                <div className="row justify-content-center g-4 mb-5">
                    {[0, 1].map((index) => (
                        <div className="col-md-5" key={index}>
                            <div style={{
                                backgroundColor: "white",
                                borderRadius: "20px",
                                padding: "25px",
                                boxShadow: "0 15px 40px rgba(0,0,0,0.08)"
                            }}>
                                <label className="fw-semibold mb-2 text-dark">
                                    Select Product {index + 1}
                                </label>
                                <select
                                    className="form-select rounded-3"
                                    onChange={(e) => handleSelect(index, e.target.value)}
                                    defaultValue=""
                                >
                                    <option value="" disabled>Choose a product...</option>
                                    {products.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>

                                {/* SELECTED PRODUCT PREVIEW */}
                                {selected[index] && (
                                    <div className="text-center mt-3">
                                        {selected[index].image && (
                                            <img
                                                src={`data:image/jpeg;base64,${selected[index].image}`}
                                                alt={selected[index].name}
                                                style={{ height: "120px", objectFit: "contain" }}
                                            />
                                        )}
                                        <h6 className="fw-bold mt-2">{selected[index].name}</h6>
                                        <p className="fw-bold mb-0" style={{ color: "#4f46e5" }}>
                                            Rs. {selected[index].price}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* COMPARISON TABLE */}
                {selected[0] && selected[1] && (
                    <div style={{
                        backgroundColor: "white",
                        borderRadius: "20px",
                        padding: "30px",
                        boxShadow: "0 15px 40px rgba(0,0,0,0.08)"
                    }}>
                        <h5 className="fw-bold mb-4 text-center" style={{ color: "#1e3c72" }}>
                            Comparison Results
                        </h5>

                        <div className="table-responsive">
                            <table className="table">
                                <thead>
                                    <tr style={{ backgroundColor: "#f8fafc" }}>
                                        <th className="text-muted fw-semibold">Feature</th>
                                        <th className="text-center fw-semibold" style={{ color: "#1e3c72" }}>
                                            {selected[0].name}
                                        </th>
                                        <th className="text-center fw-semibold" style={{ color: "#1e3c72" }}>
                                            {selected[1].name}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {compareFields.map((field) => {
                                        const better = getBetter(field.key);
                                        return (
                                            <tr key={field.key}>
                                                <td className="fw-semibold text-muted">{field.label}</td>
                                                {[0, 1].map((i) => (
                                                    <td
                                                        key={i}
                                                        className="text-center"
                                                        style={{
                                                            backgroundColor: better === i ? "#f0fdf4" : "transparent",
                                                            color: better === i ? "#16a34a" : "#1e293b",
                                                            fontWeight: better === i ? "700" : "400",
                                                            borderRadius: "8px"
                                                        }}
                                                    >
                                                        {field.format(selected[i][field.key])}
                                                        {better === i && (
                                                            <span className="ms-1" style={{ fontSize: "12px" }}>
                                                                ✅
                                                            </span>
                                                        )}
                                                    </td>
                                                ))}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* ACTION BUTTONS */}
                        {userType === "customer" && (
                            <div className="row g-3 mt-3">
                                {selected.map((product, index) => (
                                    <div className="col-md-6" key={index}>
                                        <div className="text-center p-3" style={{
                                            backgroundColor: "#f8fafc",
                                            borderRadius: "15px"
                                        }}>
                                            <h6 className="fw-bold mb-3">{product.name}</h6>
                                            <div className="d-flex gap-2 justify-content-center">
                                                <button
                                                    className="btn fw-semibold"
                                                    style={{
                                                        background: "linear-gradient(135deg, #6366f1, #06b6d4)",
                                                        color: "white",
                                                        borderRadius: "25px",
                                                        border: "none",
                                                        padding: "8px 20px"
                                                    }}
                                                    onClick={() => addToCart(product)}
                                                >
                                                    🛒 Add to Cart
                                                </button>
                                                <button
                                                    className="btn fw-semibold"
                                                    style={{
                                                        background: "linear-gradient(135deg, #22c55e, #16a34a)",
                                                        color: "white",
                                                        borderRadius: "25px",
                                                        border: "none",
                                                        padding: "8px 20px"
                                                    }}
                                                    onClick={() => handleBuy(product.id)}
                                                >
                                                    ⚡ Buy Now
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* EMPTY STATE */}
                {(!selected[0] || !selected[1]) && (
                    <div className="text-center p-5" style={{
                        backgroundColor: "white",
                        borderRadius: "20px",
                        boxShadow: "0 15px 40px rgba(0,0,0,0.08)"
                    }}>
                        <div style={{ fontSize: "50px" }}>⚖️</div>
                        <h5 className="text-muted mt-3">
                            Select two products above to start comparing
                        </h5>
                    </div>
                )}

            </div>
        </div>
    );
}

export default CompareProduct;