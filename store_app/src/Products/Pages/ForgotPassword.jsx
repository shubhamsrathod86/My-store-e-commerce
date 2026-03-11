import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

function ForgotPassword() {

    const navigate = useNavigate();

    // ✅ Steps: 1 = enter details, 2 = success
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const inputStyle = {
        width: "100%", padding: "12px 16px",
        borderRadius: "12px", border: "1.5px solid #e2e8f0",
        fontSize: "15px", outline: "none", boxSizing: "border-box",
        transition: "border 0.2s"
    };

    const handleReset = async (e) => {
        e.preventDefault();

        if (!username.trim()) {
            toast.error("Please enter your username."); return;
        }
        if (!email.trim()) {
            toast.error("Please enter your email."); return;
        }
        if (!newPassword) {
            toast.error("Please enter a new password."); return;
        }
        if (newPassword.length < 6) {
            toast.error("Password must be at least 6 characters."); return;
        }
        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match."); return;
        }

        setLoading(true);
        try {
            await axios.put("http://localhost:8080/forgotpassword", {
                username,
                email,
                newPassword
            });

            setStep(2); // ✅ Show success screen
            toast.success("Password reset successfully! ✅");

        } catch (err) {
            toast.error(err.response?.data || "Reset failed. Please try again.");
        } finally {
            setLoading(false);
        }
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
                maxWidth: "440px",
                backgroundColor: "white",
                borderRadius: "24px",
                padding: "40px 32px",
                boxShadow: "0 30px 80px rgba(0,0,0,0.25)"
            }}>

                {/* ===== STEP 1 — RESET FORM ===== */}
                {step === 1 && (
                    <>
                        {/* Header */}
                        <div style={{ textAlign: "center", marginBottom: "28px" }}>
                            <div style={{ fontSize: "50px", marginBottom: "10px" }}>🔐</div>
                            <h3 style={{ fontWeight: "800", color: "#1e3c72", margin: 0 }}>
                                Forgot Password
                            </h3>
                            <p style={{ color: "#94a3b8", fontSize: "14px", marginTop: "6px" }}>
                                Enter your username and email to reset your password
                            </p>
                        </div>

                        {/* Steps indicator */}
                        <div style={{
                            display: "flex", alignItems: "center",
                            justifyContent: "center", gap: "8px",
                            marginBottom: "24px"
                        }}>
                            {["Verify Identity", "New Password"].map((label, i) => (
                                <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <div style={{
                                        width: "28px", height: "28px",
                                        borderRadius: "50%",
                                        backgroundColor: "#1e3c72",
                                        color: "white",
                                        display: "flex", alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: "12px", fontWeight: "700"
                                    }}>
                                        {i + 1}
                                    </div>
                                    <span style={{ fontSize: "12px", fontWeight: "600", color: "#1e3c72" }}>
                                        {label}
                                    </span>
                                    {i < 1 && (
                                        <div style={{ width: "30px", height: "2px", backgroundColor: "#e2e8f0" }}></div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <form onSubmit={handleReset}>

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
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    style={inputStyle}
                                    onFocus={(e) => e.target.style.borderColor = "#1e3c72"}
                                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                                />
                            </div>

                            {/* Email */}
                            <div style={{ marginBottom: "16px" }}>
                                <label style={{
                                    fontWeight: "600", color: "#374151",
                                    fontSize: "14px", display: "block", marginBottom: "6px"
                                }}>
                                    Registered Email
                                </label>
                                <input
                                    type="email"
                                    placeholder="Enter your registered email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    style={inputStyle}
                                    onFocus={(e) => e.target.style.borderColor = "#1e3c72"}
                                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                                />
                            </div>

                            {/* Divider */}
                            <div style={{
                                display: "flex", alignItems: "center", gap: "12px",
                                margin: "20px 0"
                            }}>
                                <div style={{ flex: 1, height: "1px", backgroundColor: "#e2e8f0" }}></div>
                                <span style={{ color: "#94a3b8", fontSize: "12px", whiteSpace: "nowrap" }}>
                                    Set New Password
                                </span>
                                <div style={{ flex: 1, height: "1px", backgroundColor: "#e2e8f0" }}></div>
                            </div>

                            {/* Show/Hide toggle */}
                            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "8px" }}>
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        background: "none", border: "none",
                                        color: "#4f46e5", fontSize: "13px",
                                        fontWeight: "600", cursor: "pointer"
                                    }}>
                                    {showPassword ? "🙈 Hide" : "👁️ Show"} Password
                                </button>
                            </div>

                            {/* New Password */}
                            <div style={{ marginBottom: "16px" }}>
                                <label style={{
                                    fontWeight: "600", color: "#374151",
                                    fontSize: "14px", display: "block", marginBottom: "6px"
                                }}>
                                    New Password
                                </label>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter new password (min 6 chars)"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    style={inputStyle}
                                    onFocus={(e) => e.target.style.borderColor = "#1e3c72"}
                                    onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                                />

                                {/* Password strength bar */}
                                {newPassword && (
                                    <div style={{ marginTop: "8px" }}>
                                        <div style={{
                                            height: "4px", borderRadius: "4px",
                                            backgroundColor: "#e2e8f0"
                                        }}>
                                            <div style={{
                                                height: "100%", borderRadius: "4px",
                                                width: newPassword.length < 6 ? "30%"
                                                    : newPassword.length < 10 ? "65%" : "100%",
                                                backgroundColor: newPassword.length < 6 ? "#ef4444"
                                                    : newPassword.length < 10 ? "#f59e0b" : "#22c55e",
                                                transition: "all 0.3s"
                                            }}></div>
                                        </div>
                                        <small style={{
                                            fontWeight: "600",
                                            color: newPassword.length < 6 ? "#ef4444"
                                                : newPassword.length < 10 ? "#f59e0b" : "#22c55e"
                                        }}>
                                            {newPassword.length < 6 ? "Weak"
                                                : newPassword.length < 10 ? "Medium" : "Strong"} password
                                        </small>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div style={{ marginBottom: "24px" }}>
                                <label style={{
                                    fontWeight: "600", color: "#374151",
                                    fontSize: "14px", display: "block", marginBottom: "6px"
                                }}>
                                    Confirm New Password
                                </label>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Confirm your new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    style={{
                                        ...inputStyle,
                                        borderColor: confirmPassword
                                            ? newPassword === confirmPassword ? "#22c55e" : "#ef4444"
                                            : "#e2e8f0"
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = "#1e3c72"}
                                    onBlur={(e) => e.target.style.borderColor =
                                        confirmPassword
                                            ? newPassword === confirmPassword ? "#22c55e" : "#ef4444"
                                            : "#e2e8f0"
                                    }
                                />
                                {/* Match indicator */}
                                {confirmPassword && (
                                    <small style={{
                                        fontWeight: "600",
                                        color: newPassword === confirmPassword ? "#22c55e" : "#ef4444"
                                    }}>
                                        {newPassword === confirmPassword
                                            ? "✅ Passwords match"
                                            : "❌ Passwords do not match"}
                                    </small>
                                )}
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    width: "100%", padding: "13px",
                                    background: loading ? "#94a3b8"
                                        : "linear-gradient(135deg, #1e3c72, #4e73df)",
                                    color: "white", border: "none",
                                    borderRadius: "12px", fontWeight: "700",
                                    fontSize: "16px", cursor: loading ? "not-allowed" : "pointer",
                                    boxShadow: "0 8px 20px rgba(30,60,114,0.3)"
                                }}>
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Resetting...
                                    </>
                                ) : "🔐 Reset Password"}
                            </button>
                        </form>

                        {/* Back to Login */}
                        <div style={{ textAlign: "center", marginTop: "20px" }}>
                            <button
                                onClick={() => navigate("/login")}
                                style={{
                                    background: "none", border: "none",
                                    color: "#1e3c72", fontWeight: "600",
                                    fontSize: "14px", cursor: "pointer",
                                    textDecoration: "underline"
                                }}>
                                ← Back to Login
                            </button>
                        </div>
                    </>
                )}

                {/* ===== STEP 2 — SUCCESS SCREEN ===== */}
                {step === 2 && (
                    <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "70px", marginBottom: "16px" }}>🎉</div>
                        <h3 style={{ fontWeight: "800", color: "#1e3c72", marginBottom: "10px" }}>
                            Password Reset!
                        </h3>
                        <p style={{ color: "#64748b", marginBottom: "28px" }}>
                            Your password has been successfully updated.
                            You can now login with your new password.
                        </p>

                        <div style={{
                            backgroundColor: "#f0fdf4", borderRadius: "16px",
                            padding: "16px", marginBottom: "24px",
                            border: "1px solid #bbf7d0"
                        }}>
                            <p style={{ color: "#16a34a", fontWeight: "600", margin: 0, fontSize: "14px" }}>
                                ✅ Password changed for <strong>@{username}</strong>
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/login")}
                            style={{
                                width: "100%", padding: "13px",
                                background: "linear-gradient(135deg, #1e3c72, #4e73df)",
                                color: "white", border: "none",
                                borderRadius: "12px", fontWeight: "700",
                                fontSize: "16px", cursor: "pointer",
                                boxShadow: "0 8px 20px rgba(30,60,114,0.3)"
                            }}>
                            Go to Login →
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}

export default ForgotPassword;