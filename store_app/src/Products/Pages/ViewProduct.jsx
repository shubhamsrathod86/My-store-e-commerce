import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

function ViewProduct() {

    const [products, setProducts] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [userType, setUserType] = useState('');
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [sortBy, setSortBy] = useState("default");
    const [stockFilter, setStockFilter] = useState("all");
    const [searchText, setSearchText] = useState("");

    // ✅ Quantity per product
    const [quantities, setQuantities] = useState({});

    const navigate = useNavigate();

    const getToken = () => {
        const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
        return loginInfo?.token || null;
    };

    const getAllData = () => {
        axios.get("http://localhost:8080/getproducts")
            .then(response => {
                if (response.status === 200) {
                    setProducts(response.data);
                    setFiltered(response.data);
                    const cats = [...new Set(response.data.map(p => p.category?.name).filter(Boolean))];
                    setCategories(cats);

                    // ✅ Init quantity = 1 for each product
                    const initQty = {};
                    response.data.forEach(p => initQty[p.id] = 1);
                    setQuantities(initQty);
                }
            })
            .catch(error => console.error("Error fetching data:", error));
    };

    useEffect(() => {
        const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
        if (loginInfo) setUserType(loginInfo.userType);
        getAllData();
    }, []);

    useEffect(() => {
        let result = [...products];
        if (selectedCategory !== "all") result = result.filter(p => p.category?.name === selectedCategory);
        if (stockFilter === "inStock") result = result.filter(p => p.inStock);
        else if (stockFilter === "outOfStock") result = result.filter(p => !p.inStock);
        if (searchText.trim()) {
            result = result.filter(p =>
                p.name?.toLowerCase().includes(searchText.toLowerCase()) ||
                p.description?.toLowerCase().includes(searchText.toLowerCase())
            );
        }
        if (sortBy === "priceLow") result.sort((a, b) => a.price - b.price);
        else if (sortBy === "priceHigh") result.sort((a, b) => b.price - a.price);
        else if (sortBy === "name") result.sort((a, b) => a.name.localeCompare(b.name));
        setFiltered(result);
    }, [selectedCategory, sortBy, stockFilter, searchText, products]);

    // ✅ Update quantity for a product
    const updateQty = (productId, value, maxQty) => {
        const qty = Math.max(1, Math.min(Number(value), maxQty));
        setQuantities(prev => ({ ...prev, [productId]: qty }));
    };

    const deleteData = (id) => {
        const token = getToken();
        if (!token) { toast.error("Please login first."); navigate('/login'); return; }
        if (!window.confirm("Are you sure you want to delete this product?")) return;
        axios.delete(`http://localhost:8080/deleteProduct/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(response => {
            if (response.status === 200) {
                toast.success("Product deleted successfully! ✅");
                getAllData();
            }
        })
        .catch(error => {
            if (error.response?.status === 401) { toast.error("Session expired."); navigate('/login'); }
            else if (error.response?.status === 403) { toast.warning("You can only delete your own products."); }
            else { toast.error(error.response?.data || "Delete failed"); }
        });
    };

    // ✅ Add multiple quantities to cart
    const addToCart = (product) => {
        const qty = quantities[product.id] || 1;
        const existingCart = JSON.parse(localStorage.getItem("cartItems")) || [];

        // ✅ Add product qty times
        const itemsToAdd = Array(qty).fill(product);
        localStorage.setItem("cartItems", JSON.stringify([...existingCart, ...itemsToAdd]));
        toast.success(`${qty}x ${product.name} added to cart! 🛒`);
    };

    // ✅ Buy with selected quantity
    const handleBuy = (product) => {
        const qty = quantities[product.id] || 1;
        const items = Array(qty).fill(product);
        const total = (product.price * qty).toFixed(2);

        navigate('/payment', {
            state: {
                cartItems: items,
                totalAmount: parseFloat(total)
            }
        });
    };

    const resetFilters = () => {
        setSelectedCategory("all");
        setSortBy("default");
        setStockFilter("all");
        setSearchText("");
    };

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #eef2ff, #e0f2fe, #f0f9ff)",
            padding: "40px 16px"
        }}>
            <div className="container">

                <h2 className="text-center fw-bold mb-4" style={{ color: "#1e3c72" }}>
                    Product List
                </h2>

                {/* FILTER BAR */}
                <div className="p-4 mb-4" style={{
                    backgroundColor: "white", borderRadius: "20px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.06)"
                }}>
                    <div className="row g-3 align-items-end">

                        <div className="col-md-3">
                            <label className="fw-semibold text-dark small mb-1">Search</label>
                            <input type="text" className="form-control rounded-3"
                                placeholder="Search products..." value={searchText}
                                onChange={(e) => setSearchText(e.target.value)} />
                        </div>

                        <div className="col-md-3">
                            <label className="fw-semibold text-dark small mb-1">Category</label>
                            <select className="form-select rounded-3" value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}>
                                <option value="all">All Categories</option>
                                {categories.map((cat, i) => (
                                    <option key={i} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-2">
                            <label className="fw-semibold text-dark small mb-1">Stock</label>
                            <select className="form-select rounded-3" value={stockFilter}
                                onChange={(e) => setStockFilter(e.target.value)}>
                                <option value="all">All</option>
                                <option value="inStock">In Stock</option>
                                <option value="outOfStock">Out of Stock</option>
                            </select>
                        </div>

                        <div className="col-md-2">
                            <label className="fw-semibold text-dark small mb-1">Sort By</label>
                            <select className="form-select rounded-3" value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}>
                                <option value="default">Default</option>
                                <option value="priceLow">Price: Low to High</option>
                                <option value="priceHigh">Price: High to Low</option>
                                <option value="name">Name A-Z</option>
                            </select>
                        </div>

                        <div className="col-md-2">
                            <button className="btn w-100 fw-semibold"
                                style={{ backgroundColor: "#f1f5f9", color: "#1e3c72", borderRadius: "15px", border: "none" }}
                                onClick={resetFilters}>
                                Reset ↺
                            </button>
                        </div>
                    </div>

                    <p className="text-muted small mt-3 mb-0">
                        Showing <strong>{filtered.length}</strong> of <strong>{products.length}</strong> products
                    </p>
                </div>

                {/* PRODUCTS GRID */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                    gap: "20px"
                }}>
                    {filtered.length === 0 ? (
                        <div style={{ gridColumn: "1 / -1" }}>
                            <div className="text-center p-5" style={{
                                backgroundColor: "white", borderRadius: "20px",
                                boxShadow: "0 15px 40px rgba(0,0,0,0.08)"
                            }}>
                                <div style={{ fontSize: "50px" }}>🔍</div>
                                <h5 className="text-muted mt-3">No products found</h5>
                                <button className="btn mt-2"
                                    style={{ backgroundColor: "#1e3c72", color: "white", borderRadius: "25px", border: "none" }}
                                    onClick={resetFilters}>
                                    Clear Filters
                                </button>
                            </div>
                        </div>
                    ) : (
                        filtered.map((p) => (
                            <div key={p.id} style={{
                                backgroundColor: "white", borderRadius: "20px",
                                boxShadow: "0 10px 30px rgba(0,0,0,0.07)",
                                padding: "20px", transition: "0.3s",
                                display: "flex", flexDirection: "column"
                            }}
                                onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-6px)"}
                                onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
                            >
                                {p.image && (
                                    <div className="text-center mb-3">
                                        <img src={`data:image/jpeg;base64,${p.image}`} alt={p.name}
                                            style={{ height: "150px", objectFit: "contain", maxWidth: "100%" }} />
                                    </div>
                                )}

                                <h6 className="fw-bold mb-1">{p.name}</h6>
                                <p className="text-muted small mb-1">Category: {p.category?.name}</p>
                                <p className="text-muted small mb-1">Supplier: {p.supplier}</p>
                                <p className="text-muted small mb-2">Available: {p.quantity}</p>

                                {/* Stock badges */}
                                <div style={{ marginBottom: "10px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                    <span style={{
                                        fontSize: "11px", padding: "3px 10px", borderRadius: "10px",
                                        backgroundColor: p.inStock ? "#dcfce7" : "#fee2e2",
                                        color: p.inStock ? "#16a34a" : "#dc2626"
                                    }}>
                                        {p.inStock ? "✅ In Stock" : "❌ Out of Stock"}
                                    </span>
                                    {p.quantity <= 5 && p.quantity > 0 && (
                                        <span style={{
                                            fontSize: "11px", padding: "3px 10px", borderRadius: "10px",
                                            backgroundColor: "#fef9c3", color: "#ca8a04"
                                        }}>
                                            ⚠️ Only {p.quantity} left!
                                        </span>
                                    )}
                                </div>

                                <div className="fw-bold mb-3" style={{ color: "#4f46e5", fontSize: "16px" }}>
                                    Rs. {p.price}
                                    {/* ✅ Show total if qty > 1 */}
                                    {quantities[p.id] > 1 && (
                                        <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "500", marginLeft: "6px" }}>
                                            × {quantities[p.id]} = Rs. {(p.price * quantities[p.id]).toFixed(2)}
                                        </span>
                                    )}
                                </div>

                                {/* ✅ QUANTITY SELECTOR — customers only */}
                                {userType === 'customer' && p.inStock && (
                                    <div style={{
                                        display: "flex", alignItems: "center",
                                        gap: "8px", marginBottom: "12px",
                                        backgroundColor: "#f8fafc",
                                        borderRadius: "12px", padding: "8px 12px"
                                    }}>
                                        <span style={{ fontSize: "13px", fontWeight: "600", color: "#64748b" }}>
                                            Qty:
                                        </span>

                                        {/* Minus */}
                                        <button
                                            onClick={() => updateQty(p.id, (quantities[p.id] || 1) - 1, p.quantity)}
                                            style={{
                                                width: "28px", height: "28px",
                                                borderRadius: "50%", border: "none",
                                                backgroundColor: quantities[p.id] <= 1 ? "#e2e8f0" : "#1e3c72",
                                                color: quantities[p.id] <= 1 ? "#94a3b8" : "white",
                                                fontWeight: "700", fontSize: "16px",
                                                cursor: quantities[p.id] <= 1 ? "not-allowed" : "pointer",
                                                display: "flex", alignItems: "center", justifyContent: "center"
                                            }}
                                            disabled={quantities[p.id] <= 1}
                                        >
                                            −
                                        </button>

                                        {/* Count */}
                                        <input
                                            type="number"
                                            min="1"
                                            max={p.quantity}
                                            value={quantities[p.id] || 1}
                                            onChange={(e) => updateQty(p.id, e.target.value, p.quantity)}
                                            style={{
                                                width: "44px", textAlign: "center",
                                                border: "1.5px solid #e2e8f0",
                                                borderRadius: "8px", padding: "4px",
                                                fontSize: "14px", fontWeight: "600",
                                                outline: "none"
                                            }}
                                        />

                                        {/* Plus */}
                                        <button
                                            onClick={() => updateQty(p.id, (quantities[p.id] || 1) + 1, p.quantity)}
                                            style={{
                                                width: "28px", height: "28px",
                                                borderRadius: "50%", border: "none",
                                                backgroundColor: quantities[p.id] >= p.quantity ? "#e2e8f0" : "#1e3c72",
                                                color: quantities[p.id] >= p.quantity ? "#94a3b8" : "white",
                                                fontWeight: "700", fontSize: "16px",
                                                cursor: quantities[p.id] >= p.quantity ? "not-allowed" : "pointer",
                                                display: "flex", alignItems: "center", justifyContent: "center"
                                            }}
                                            disabled={quantities[p.id] >= p.quantity}
                                        >
                                            +
                                        </button>

                                        <span style={{ fontSize: "12px", color: "#94a3b8", marginLeft: "auto" }}>
                                            Max: {p.quantity}
                                        </span>
                                    </div>
                                )}

                                {/* Seller/Admin buttons */}
                                {(userType === 'seller' || userType === 'admin') && (
                                    <div className="d-flex gap-2 mt-auto">
                                        <Link className="btn btn-outline-primary w-50"
                                            style={{ borderRadius: "20px" }}
                                            to={`/edit/${p.id}`}>
                                            Edit
                                        </Link>
                                        <button className="btn btn-outline-danger w-50"
                                            style={{ borderRadius: "20px" }}
                                            onClick={() => deleteData(p.id)}>
                                            Delete
                                        </button>
                                    </div>
                                )}

                                {/* Customer buttons */}
                                {userType === 'customer' && (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "auto" }}>
                                        <button
                                            className="btn w-100 fw-semibold"
                                            style={{
                                                background: p.inStock
                                                    ? "linear-gradient(135deg, #1e3c72, #4e73df)"
                                                    : "#e2e8f0",
                                                borderRadius: "30px",
                                                color: p.inStock ? "white" : "#94a3b8",
                                                border: "none"
                                            }}
                                            onClick={() => addToCart(p)}
                                            disabled={!p.inStock}
                                        >
                                            {p.inStock ? `🛒 Add ${quantities[p.id] > 1 ? quantities[p.id] + "x " : ""}to Cart` : "Out of Stock"}
                                        </button>

                                        {p.inStock && (
                                            <button
                                                className="btn w-100 fw-semibold"
                                                style={{
                                                    background: "linear-gradient(135deg, #28a745, #20c997)",
                                                    borderRadius: "30px", color: "white", border: "none"
                                                }}
                                                onClick={() => handleBuy(p)}
                                            >
                                                ⚡ Buy {quantities[p.id] > 1 ? quantities[p.id] + "x " : ""}Now
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default ViewProduct;