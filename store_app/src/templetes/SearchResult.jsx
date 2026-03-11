import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

function SearchResult() {

    const [searchParams] = useSearchParams();
    const query = searchParams.get("q") || "";
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
    const userType = loginInfo?.userType;
    const token = loginInfo?.token;

    useEffect(() => {
        if (!query) return;

        setLoading(true);
        axios.get("http://localhost:8080/getproducts")
            .then(response => {
                // ✅ Filter products by name or category
                const filtered = response.data.filter(p =>
                    p.name?.toLowerCase().includes(query.toLowerCase()) ||
                    p.category?.name?.toLowerCase().includes(query.toLowerCase()) ||
                    p.description?.toLowerCase().includes(query.toLowerCase())
                );
                setResults(filtered);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [query]);

    const addToCart = (product) => {
        const existingCart = JSON.parse(localStorage.getItem("cartItems")) || [];
        localStorage.setItem("cartItems", JSON.stringify([...existingCart, product]));
        alert(`${product.name} added to cart!`);
    };

    const handleBuy = async (productId) => {
        if (!token) {
            alert("Please login first.");
            return;
        }
        try {
            const response = await axios.post(
                `http://localhost:8080/api/products/${productId}/buy`,
                {},
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            alert(response.data);
            // Refresh results
            const res = await axios.get("http://localhost:8080/getproducts");
            const filtered = res.data.filter(p =>
                p.name?.toLowerCase().includes(query.toLowerCase()) ||
                p.category?.name?.toLowerCase().includes(query.toLowerCase())
            );
            setResults(filtered);
        } catch (error) {
            alert(error.response?.data || "Purchase failed!");
        }
    };

    const handleDelete = async (productId) => {
        if (!token) { alert("Please login first."); return; }
        if (!window.confirm("Delete this product?")) return;
        try {
            await axios.delete(
                `http://localhost:8080/deleteProduct/${productId}`,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            alert("Deleted successfully!");
            setResults(results.filter(p => p.id !== productId));
        } catch (error) {
            alert(error.response?.data || "Delete failed");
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
            padding: "70px 20px"
        }}>
            <div className="container">

                <h2 className="text-center fw-bold mb-2" style={{ color: "#1e3c72" }}>
                    Search Results
                </h2>
                <p className="text-center text-muted mb-5">
                    {results.length} result{results.length !== 1 ? 's' : ''} for "<strong>{query}</strong>"
                </p>

                {results.length === 0 ? (
                    <div className="text-center p-5" style={{
                        backgroundColor: "white",
                        borderRadius: "20px",
                        boxShadow: "0 15px 40px rgba(0,0,0,0.08)"
                    }}>
                        <h5 className="text-muted">No products found for "{query}"</h5>
                        <button
                            className="btn mt-3"
                            style={{
                                backgroundColor: "#1e3c72",
                                color: "white",
                                borderRadius: "25px",
                                padding: "8px 24px"
                            }}
                            onClick={() => navigate(-1)}
                        >
                            Go Back
                        </button>
                    </div>
                ) : (
                    <div className="row g-4">
                        {results.map((p) => (
                            <div className="col-md-4 col-lg-3" key={p.id}>
                                <div style={{
                                    backgroundColor: "white",
                                    borderRadius: "20px",
                                    boxShadow: "0 15px 40px rgba(0,0,0,0.08)",
                                    padding: "20px",
                                    transition: "0.3s"
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-6px)"}
                                onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
                                >
                                    {p.image && (
                                        <div className="text-center mb-3">
                                            <img
                                                src={`data:image/jpeg;base64,${p.image}`}
                                                alt={p.name}
                                                style={{ height: "150px", objectFit: "contain" }}
                                            />
                                        </div>
                                    )}

                                    <h6 className="fw-bold">{p.name}</h6>
                                    <p className="text-muted small mb-1">Category: {p.category?.name}</p>
                                    <p className="text-muted small mb-1">Qty: {p.quantity}</p>
                                    <div className="fw-bold mb-3" style={{ color: "#4f46e5" }}>
                                        Rs. {p.price}
                                    </div>

                                    {(userType === 'seller' || userType === 'admin') && (
                                        <div className="d-flex gap-2 mb-2">
                                            <Link
                                                className='btn btn-outline-primary w-50'
                                                style={{ borderRadius: "20px" }}
                                                to={`/edit/${p.id}`}
                                            >
                                                Edit
                                            </Link>
                                            <button
                                                className='btn btn-outline-danger w-50'
                                                style={{ borderRadius: "20px" }}
                                                onClick={() => handleDelete(p.id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}

                                    {userType === 'customer' && (
                                        <>
                                            <button
                                                className='btn w-100 fw-semibold mb-2'
                                                style={{
                                                    background: "linear-gradient(135deg, #1e3c72, #4e73df)",
                                                    borderRadius: "30px",
                                                    color: "white",
                                                    border: "none"
                                                }}
                                                onClick={() => addToCart(p)}
                                            >
                                                Add to Cart
                                            </button>
                                            <button
                                                className='btn w-100 fw-semibold'
                                                style={{
                                                    background: "linear-gradient(135deg, #28a745, #20c997)",
                                                    borderRadius: "30px",
                                                    color: "white",
                                                    border: "none"
                                                }}
                                                onClick={() => handleBuy(p.id)}
                                            >
                                                Buy Now
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default SearchResult;