import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import "../../../node_modules/bootstrap/dist/css/bootstrap.css";
import axios from 'axios';
import { toast } from 'react-toastify';

function AddProduct() {

  const { register, handleSubmit, reset } = useForm();
  const [instock, setInstock] = useState(false);
  const [image, setImage] = useState(null);

  function formSubmit(data) {
    const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
    const token = loginInfo?.token;

    if (!token) { toast.error("Please login first."); return; }

    const userType = loginInfo?.userType;
    if (userType !== "seller" && userType !== "admin") {
      toast.warning("Only sellers and admins can add products.");
      return;
    }

    if (!image) { toast.warning("Please select a product image."); return; }

    const productData = new FormData();
    productData.append('name', data.productName);
    productData.append('price', data.productPrice);
    productData.append('category', data.category);
    productData.append('description', data.description);
    productData.append('supplier', data.supplier);
    productData.append('quantity', data.quantity);
    productData.append('inStock', instock);
    productData.append('image', image);

    axios.post("http://localhost:8080/product", productData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${token}`
      }
    })
    .then((response) => {
      if (response.status === 200) {
        toast.success("Product Added Successfully! ✅");
        reset();
        setImage(null);
        setInstock(false);
      }
    })
    .catch((error) => {
      if (error.response?.status === 401) {
        toast.error("Unauthorized. Please login again.");
      } else if (error.response?.status === 403) {
        toast.error("You don't have permission to add products.");
      } else {
        toast.error("Failed to add product. Please try again.");
      }
    });
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f8f9fc, #eef2f7)",
      padding: "70px 20px"
    }}>
      <div className="container">
        <h2 className="text-center fw-bold mb-5" style={{ color: "#1e3c72", letterSpacing: "1px" }}>
          Add Product
        </h2>
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="card p-5 border-0" style={{
              borderRadius: "18px", backgroundColor: "#ffffff",
              boxShadow: "0 15px 40px rgba(0,0,0,0.08)"
            }}>
              <form onSubmit={handleSubmit(formSubmit)}>

                <div className="mb-3">
                  <label className="fw-semibold text-dark">Product Name</label>
                  <input type="text" className="form-control rounded-3 shadow-sm" {...register('productName')} />
                </div>

                <div className="mb-3">
                  <label className="fw-semibold text-dark">Product Price</label>
                  <input type="number" step="0.01" className="form-control rounded-3 shadow-sm" {...register('productPrice')} />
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

                <div className="mb-3">
                  <label className="fw-semibold text-dark">In Stock</label>&nbsp;&nbsp;
                  <input
                    type="checkbox"
                    checked={instock}
                    onChange={(e) => setInstock(e.target.checked)}
                    style={{ transform: "scale(1.2)" }}
                  />
                </div>

                <div className="mb-4">
                  <label className="fw-semibold text-dark">Product Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control rounded-3 shadow-sm"
                    onChange={(e) => setImage(e.target.files[0])}
                  />
                  {image && (
                    <small className="text-success mt-1 d-block">
                      Selected: {image.name}
                    </small>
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
                    Submit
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

export default AddProduct;