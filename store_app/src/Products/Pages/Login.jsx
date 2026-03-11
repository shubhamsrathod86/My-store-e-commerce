import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const isTokenExpired = (token) => {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp < Date.now() / 1000;
    } catch (e) { return true; }
};

function Login() {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const navigate = useNavigate();

    useEffect(() => {
        try {
            const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
            if (loginInfo?.token && !isTokenExpired(loginInfo.token)) {
                if (loginInfo.userType === "admin") navigate("/admin");
                else navigate("/dashboard");
            } else {
                localStorage.removeItem("loginInfo");
                localStorage.removeItem("cartItems");
            }
        } catch (e) {
            localStorage.removeItem("loginInfo");
        }
    }, [navigate]);

    const onSubmit = async (data) => {
        try {
            const response = await axios.post("http://localhost:8080/login", {
                username: data.username,
                password: data.password
            });
            if (response.status === 200) {
                localStorage.setItem("loginInfo", JSON.stringify(response.data));
                toast.success(`Welcome ${response.data.name}! 👋`);
                if (response.data.userType === "admin") navigate("/admin");
                else navigate("/dashboard");
            }
        } catch (error) {
            if (error.response?.status === 401) toast.error("Invalid username or password.");
            else toast.error("Something went wrong.");
        }
    };

    const inputStyle = {
        width: "100%", padding: "12px 16px",
        borderRadius: "12px", border: "1.5px solid #e2e8f0",
        fontSize: "15px", outline: "none", boxSizing: "border-box"
    };

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #1e3c72, #4e73df, #06b6d4)",
            display: "flex", alignItems: "center",
            justifyContent: "center", padding: "20px"
        }}>
            <div style={{
                width: "100%", maxWidth: "420px",
                backgroundColor: "white", borderRadius: "24px",
                padding: "40px 32px",
                boxShadow: "0 30px 80px rgba(0,0,0,0.25)"
            }}>

                {/* Logo */}
                <div style={{ textAlign: "center", marginBottom: "28px" }}>
                    <div style={{ fontSize: "50px", marginBottom: "8px" }}>🛍️</div>
                    <h3 style={{ fontWeight: "800", color: "#1e3c72", margin: 0 }}>My Store</h3>
                    <p style={{ color: "#94a3b8", marginTop: "4px", fontSize: "14px" }}>
                        Sign in to your account
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>

                    {/* Username */}
                    <div style={{ marginBottom: "16px" }}>
                        <label style={{
                            fontWeight: "600", color: "#374151",
                            fontSize: "14px", display: "block", marginBottom: "6px"
                        }}>
                            Username
                        </label>
                        <input
                            type="text"
                            placeholder="Enter your username"
                            style={inputStyle}
                            onFocus={(e) => e.target.style.borderColor = "#1e3c72"}
                            onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                            {...register("username", { required: "Username is required" })}
                        />
                        {errors.username && (
                            <small style={{ color: "#ef4444" }}>{errors.username.message}</small>
                        )}
                    </div>

                    {/* Password */}
                    <div style={{ marginBottom: "24px" }}>

                        {/* ✅ Label + Forgot Password link side by side */}
                        <div style={{
                            display: "flex", justifyContent: "space-between",
                            alignItems: "center", marginBottom: "6px"
                        }}>
                            <label style={{
                                fontWeight: "600", color: "#374151", fontSize: "14px"
                            }}>
                                Password
                            </label>
                            <button
                                type="button"
                                onClick={() => navigate("/forgot-password")}
                                style={{
                                    background: "none", border: "none",
                                    color: "#4f46e5", fontSize: "13px",
                                    fontWeight: "600", cursor: "pointer",
                                    textDecoration: "underline"
                                }}>
                                Forgot Password?
                            </button>
                        </div>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            style={inputStyle}
                            onFocus={(e) => e.target.style.borderColor = "#1e3c72"}
                            onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                            {...register("password", { required: "Password is required" })}
                        />
                        {errors.password && (
                            <small style={{ color: "#ef4444" }}>{errors.password.message}</small>
                        )}
                    </div>

                    {/* Submit */}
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
                        Login →
                    </button>
                </form>

                {/* Register link */}
                <div style={{ textAlign: "center", marginTop: "20px" }}>
                    <span style={{ color: "#94a3b8", fontSize: "14px" }}>
                        Don't have an account?{" "}
                    </span>
                    <button
                        onClick={() => navigate("/register")}
                        style={{
                            background: "none", border: "none",
                            color: "#1e3c72", fontWeight: "600",
                            fontSize: "14px", cursor: "pointer",
                            textDecoration: "underline"
                        }}>
                        Register
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Login;