import React from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

function Register() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const response = await axios.post("http://localhost:8080/register", data);
      if (response.status === 200) {
        toast.success("Registered successfully! Please login.");
        navigate("/login");
      }
    } catch (error) {
      toast.error(error.response?.data || "Registration failed.");
    }
  };

  const inputStyle = {
    width: "100%", padding: "12px 16px",
    borderRadius: "12px", border: "1.5px solid #e2e8f0",
    fontSize: "15px", outline: "none", boxSizing: "border-box"
  };

  const labelStyle = {
    fontWeight: "600", color: "#374151",
    fontSize: "14px", display: "block", marginBottom: "6px"
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1e3c72, #4e73df, #06b6d4)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px"
    }}>
      <div style={{
        width: "100%",
        maxWidth: "460px",
        backgroundColor: "white",
        borderRadius: "24px",
        padding: "40px 32px",
        boxShadow: "0 30px 80px rgba(0,0,0,0.25)"
      }}>

        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "50px", marginBottom: "8px" }}>🛍️</div>
          <h3 style={{ fontWeight: "800", color: "#1e3c72", margin: 0 }}>Create Account</h3>
          <p style={{ color: "#94a3b8", marginTop: "4px", fontSize: "14px" }}>
            Join My Store today
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>

          {[
            { label: "Full Name", name: "name", type: "text", placeholder: "Enter your name" },
            { label: "Username", name: "username", type: "text", placeholder: "Choose a username" },
            { label: "Email", name: "email", type: "email", placeholder: "Enter your email" },
            { label: "Password", name: "password", type: "password", placeholder: "Create a password" },
          ].map((field, i) => (
            <div key={i} style={{ marginBottom: "16px" }}>
              <label style={labelStyle}>{field.label}</label>
              <input
                type={field.type}
                placeholder={field.placeholder}
                style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = "#1e3c72"}
                onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                {...register(field.name, { required: `${field.label} is required` })}
              />
              {errors[field.name] && (
                <small style={{ color: "#ef4444" }}>{errors[field.name].message}</small>
              )}
            </div>
          ))}

          <div style={{ marginBottom: "24px" }}>
            <label style={labelStyle}>User Type</label>
            <select
              style={inputStyle}
              {...register("userType", { required: "Please select user type" })}
            >
              <option value="">Select role...</option>
              <option value="customer">Customer</option>
              <option value="seller">Seller</option>
            </select>
            {errors.userType && (
              <small style={{ color: "#ef4444" }}>{errors.userType.message}</small>
            )}
          </div>

          <button
            type="submit"
            style={{
              width: "100%", padding: "13px",
              background: "linear-gradient(135deg, #1e3c72, #4e73df)",
              color: "white", border: "none",
              borderRadius: "12px", fontWeight: "700",
              fontSize: "16px", cursor: "pointer",
              boxShadow: "0 8px 20px rgba(30,60,114,0.3)"
            }}>
            Create Account →
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <span style={{ color: "#94a3b8", fontSize: "14px" }}>Already have an account? </span>
          <button
            onClick={() => navigate("/login")}
            style={{
              background: "none", border: "none",
              color: "#1e3c72", fontWeight: "600",
              fontSize: "14px", cursor: "pointer",
              textDecoration: "underline"
            }}>
            Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default Register;