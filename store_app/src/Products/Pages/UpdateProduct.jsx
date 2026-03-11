import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

function UpdateProduct() {

    const { id } = useParams();
    const navigate = useNavigate();
    const { handleSubmit, register, reset } = useForm();
    const [imagePreview, setImagePreview] = useState(null);

    const getToken = () => {
        const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
        return loginInfo?.token || null;
    };

    useEffect(() => {
        axios.get(`http://localhost:8080/getproducts`)
            .then(response => {
                const productData = response.data.find(p => p.id === parseInt(id));
                if (!productData) { toast.error("Product not found"); navigate('/dashboard'); return; }
                reset({
                    name: productData.name, price: productData.price,
                    category: productData.category?.name || '',
                    description: productData.description, supplier: productData.supplier,
                    quantity: productData.quantity, inStock: productData.inStock,
                });
                if (productData.image) setImagePreview(`data:image/jpeg;base64,${productData.image}`);
            })
            .catch(() => toast.error("Failed to load product data"));
    }, [id, reset, navigate]);

    const formSubmit = async (data) => {
        const token = getToken();
        if (!token) { toast.error("Please login first."); navigate('/login'); return; }

        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('price', data.price);
        formData.append('description', data.description);
        formData.append('supplier', data.supplier);
        formData.append('quantity', data.quantity);
        formData.append('inStock', data.inStock ? true : false);
        formData.append('category', data.category);
        if (data.image && data.image[0]) formData.append('image', data.image[0]);

        try {
            await axios.put(
                `http://localhost:8080/updateProduct/${id}`,
                formData,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            toast.success("Product updated successfully! ✅");
            navigate('/dashboard');
        } catch (error) {
            if (error.response?.status === 401) {
                toast.error("Session expired. Please login again.");
                navigate('/login');
            } else if (error.response?.status === 403) {
                toast.warning("You can only update your own products.");
            } else {
                toast.error(error.response?.data || "Failed to update product");
            }
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) setImagePreview(URL.createObjectURL(file));
    };

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #eef2ff, #e0f2fe, #f0f9ff)",
            padding: "70px 20px"
        }}>
            <div className="container">
                <h2 className="text-center fw-bold mb-5" style={{ color: "#1e3c72" }}>
                    Update Product
                </h2>
                <div className="row justify-content-center">
                    <div className="col-md-8 col-lg-6">
                        <div className="p-5" style={{
                            backgroundColor: "white", borderRadius: "20px",
                            boxShadow: "0 15px 40px rgba(0,0,0,0.08)"
                        }}>
                            <form onSubmit={handleSubmit(formSubmit)} encType="multipart/form-data">

                                <div className="mb-3">
                                    <label className="fw-semibold text-dark">Product Name</label>
                                    <input type="text" className="form-control rounded-3 shadow-sm" {...register('name')} />
                                </div>
                                <div className="mb-3">
                                    <label className="fw-semibold text-dark">Price</label>
                                    <input type="number" step="0.01" className="form-control rounded-3 shadow-sm" {...register('price')} />
                                </div>
                                <div className="mb-3">
                                    <label className="fw-semibold text-dark">Category</label>
                                    <input type="text" className="form-control rounded-3 shadow-sm" {...register('category')} />
                                </div>
                                <div className="mb-3">
                                    <label className="fw-semibold text-dark">Description</label>
                                    <input type="text" className="form-control rounded-3 shadow-sm" {...register('description')} />
                                </div>
                                <div className="mb-3">
                                    <label className="fw-semibold text-dark">Supplier</label>
                                    <input type="text" className="form-control rounded-3 shadow-sm" {...register('supplier')} />
                                </div>
                                <div className="mb-3">
                                    <label className="fw-semibold text-dark">Quantity</label>
                                    <input type="number" className="form-control rounded-3 shadow-sm" {...register('quantity')} />
                                </div>
                                <div className="mb-3 form-check">
                                    <input type="checkbox" className="form-check-input" {...register('inStock')} id="inStockCheck" />
                                    <label htmlFor="inStockCheck" className="form-check-label fw-semibold text-dark">In Stock</label>
                                </div>
                                <div className="mb-4">
                                    <label className="fw-semibold text-dark">Product Image</label>
                                    <input
                                        type="file" accept="image/*"
                                        className="form-control rounded-3 shadow-sm"
                                        {...register('image')}
                                        onChange={handleImageChange}
                                    />
                                    {imagePreview && (
                                        <div className="text-center mt-3">
                                            <img src={imagePreview} alt="Preview"
                                                className="img-fluid rounded-3 shadow-sm"
                                                style={{ maxHeight: '200px' }} />
                                        </div>
                                    )}
                                </div>

                                <div className="text-center">
                                    <button
                                        type="submit"
                                        className="btn px-5 py-2 fw-semibold"
                                        style={{
                                            backgroundColor: "#1e3c72", color: "white",
                                            borderRadius: "30px", boxShadow: "0 8px 20px rgba(30,60,114,0.3)", transition: "0.3s"
                                        }}
                                        onMouseEnter={(e) => { e.target.style.backgroundColor = "#2a5298"; e.target.style.transform = "translateY(-2px)"; }}
                                        onMouseLeave={(e) => { e.target.style.backgroundColor = "#1e3c72"; e.target.style.transform = "translateY(0)"; }}
                                    >
                                        Update Product
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default UpdateProduct;