import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

function Profile() {

    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("profile");
    const [editMode, setEditMode] = useState(false);

    // Edit profile fields
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");

    // Password fields
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);

    const getToken = () => JSON.parse(localStorage.getItem("loginInfo"))?.token || null;

    useEffect(() => {
        const token = getToken();
        if (!token) { navigate('/login'); return; }

        axios.get("http://localhost:8080/profile", {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => {
            setProfile(res.data);
            setName(res.data.name || "");
            setEmail(res.data.email || "");
        })
        .catch(() => toast.error("Failed to load profile"))
        .finally(() => setLoading(false));
    }, [navigate]);

    const handleUpdateProfile = async () => {
        const token = getToken();
        try {
            await axios.put("http://localhost:8080/updateprofile",
                { name, email },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            // ✅ Update localStorage name
            const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
            loginInfo.name = name;
            localStorage.setItem("loginInfo", JSON.stringify(loginInfo));

            setProfile({ ...profile, name, email });
            setEditMode(false);
            toast.success("Profile updated successfully! ✅");
        } catch (err) {
            toast.error(err.response?.data || "Update failed");
        }
    };

    const handleChangePassword = async () => {
        if (!oldPassword || !newPassword || !confirmPassword) {
            toast.error("Please fill all password fields."); return;
        }
        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match."); return;
        }
        if (newPassword.length < 6) {
            toast.error("Password must be at least 6 characters."); return;
        }

        const token = getToken();
        try {
            await axios.put("http://localhost:8080/changepassword",
                { oldPassword, newPassword },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            toast.success("Password changed successfully! ✅");
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (err) {
            toast.error(err.response?.data || "Password change failed");
        }
    };

    const getRoleColor = (userType) => {
        switch (userType) {
            case "admin":    return { bg: "#fef3c7", color: "#d97706" };
            case "seller":   return { bg: "#dbeafe", color: "#1d4ed8" };
            case "customer": return { bg: "#f3e8ff", color: "#7c3aed" };
            default:         return { bg: "#f1f5f9", color: "#64748b" };
        }
    };

    const getRoleIcon = (userType) => {
        switch (userType) {
            case "admin":    return "👑";
            case "seller":   return "🏪";
            case "customer": return "👤";
            default:         return "❓";
        }
    };

    const tabStyle = (tab) => ({
        padding: "10px 24px", borderRadius: "25px",
        border: "none", fontWeight: "600",
        cursor: "pointer", transition: "0.3s",
        backgroundColor: activeTab === tab ? "#1e3c72" : "#f1f5f9",
        color: activeTab === tab ? "white" : "#334155"
    });

    const inputStyle = {
        width: "100%", padding: "12px 16px",
        borderRadius: "12px", border: "1.5px solid #e2e8f0",
        fontSize: "15px", outline: "none", boxSizing: "border-box"
    };

    if (loading) return (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "90vh" }}>
            <div className="spinner-border text-primary"></div>
        </div>
    );

    const roleStyle = getRoleColor(profile?.userType);

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #eef2ff, #e0f2fe, #f0f9ff)",
            padding: "40px 16px"
        }}>
            <div style={{ maxWidth: "680px", margin: "0 auto" }}>

                {/* PROFILE HERO CARD */}
                <div style={{
                    background: "linear-gradient(135deg, #1e3c72, #4e73df)",
                    borderRadius: "24px",
                    padding: "40px 32px",
                    textAlign: "center",
                    color: "white",
                    marginBottom: "24px",
                    boxShadow: "0 20px 50px rgba(30,60,114,0.3)"
                }}>
                    {/* Avatar */}
                    <div style={{
                        width: "80px", height: "80px",
                        borderRadius: "50%",
                        background: "rgba(255,255,255,0.2)",
                        display: "flex", alignItems: "center",
                        justifyContent: "center",
                        fontSize: "36px",
                        margin: "0 auto 16px"
                    }}>
                        {getRoleIcon(profile?.userType)}
                    </div>

                    <h3 style={{ fontWeight: "800", marginBottom: "6px" }}>
                        {profile?.name}
                    </h3>
                    <p style={{ opacity: 0.8, marginBottom: "12px", fontSize: "14px" }}>
                        @{profile?.username}
                    </p>

                    <span style={{
                        ...roleStyle,
                        padding: "4px 16px", borderRadius: "20px",
                        fontSize: "13px", fontWeight: "600"
                    }}>
                        {getRoleIcon(profile?.userType)} {profile?.userType}
                    </span>
                </div>

                {/* TABS */}
                <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
                    <button style={tabStyle("profile")} onClick={() => setActiveTab("profile")}>
                        👤 My Profile
                    </button>
                    <button style={tabStyle("password")} onClick={() => setActiveTab("password")}>
                        🔒 Change Password
                    </button>
                </div>

                {/* ===== PROFILE TAB ===== */}
                {activeTab === "profile" && (
                    <div style={{
                        backgroundColor: "white", borderRadius: "20px",
                        padding: "32px", boxShadow: "0 10px 30px rgba(0,0,0,0.07)"
                    }}>
                        <div style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "24px"
                        }}>
                            <h5 style={{ fontWeight: "700", color: "#1e3c72", margin: 0 }}>
                                Profile Details
                            </h5>
                            {!editMode && (
                                <button onClick={() => setEditMode(true)}
                                    style={{
                                        backgroundColor: "#eef2ff", color: "#4f46e5",
                                        border: "none", borderRadius: "20px",
                                        padding: "8px 18px", fontWeight: "600",
                                        cursor: "pointer", fontSize: "14px"
                                    }}>
                                    ✏️ Edit
                                </button>
                            )}
                        </div>

                        {editMode ? (
                            /* EDIT MODE */
                            <div>
                                <div style={{ marginBottom: "16px" }}>
                                    <label style={{ fontWeight: "600", fontSize: "14px", color: "#374151", display: "block", marginBottom: "6px" }}>
                                        Full Name
                                    </label>
                                    <input
                                        type="text" value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        style={inputStyle}
                                        onFocus={(e) => e.target.style.borderColor = "#1e3c72"}
                                        onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                                    />
                                </div>

                                <div style={{ marginBottom: "24px" }}>
                                    <label style={{ fontWeight: "600", fontSize: "14px", color: "#374151", display: "block", marginBottom: "6px" }}>
                                        Email
                                    </label>
                                    <input
                                        type="email" value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        style={inputStyle}
                                        onFocus={(e) => e.target.style.borderColor = "#1e3c72"}
                                        onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                                    />
                                </div>

                                <div style={{ display: "flex", gap: "10px" }}>
                                    <button onClick={handleUpdateProfile}
                                        style={{
                                            flex: 1, padding: "12px",
                                            background: "linear-gradient(135deg, #1e3c72, #4e73df)",
                                            color: "white", border: "none",
                                            borderRadius: "12px", fontWeight: "600",
                                            cursor: "pointer"
                                        }}>
                                        Save Changes
                                    </button>
                                    <button onClick={() => { setEditMode(false); setName(profile.name); setEmail(profile.email); }}
                                        style={{
                                            flex: 1, padding: "12px",
                                            backgroundColor: "#f1f5f9", color: "#334155",
                                            border: "none", borderRadius: "12px",
                                            fontWeight: "600", cursor: "pointer"
                                        }}>
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            /* VIEW MODE */
                            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                                {[
                                    { label: "Full Name", value: profile?.name, icon: "👤" },
                                    { label: "Username", value: `@${profile?.username}`, icon: "🔖" },
                                    { label: "Email", value: profile?.email || "Not set", icon: "📧" },
                                    { label: "Role", value: profile?.userType, icon: getRoleIcon(profile?.userType) },
                                ].map((item, i) => (
                                    <div key={i} style={{
                                        display: "flex", alignItems: "center",
                                        gap: "14px", padding: "14px 16px",
                                        backgroundColor: "#f8fafc", borderRadius: "14px"
                                    }}>
                                        <span style={{ fontSize: "22px" }}>{item.icon}</span>
                                        <div>
                                            <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8", fontWeight: "500" }}>
                                                {item.label}
                                            </p>
                                            <p style={{ margin: 0, fontWeight: "600", color: "#1e293b" }}>
                                                {item.value}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ===== PASSWORD TAB ===== */}
                {activeTab === "password" && (
                    <div style={{
                        backgroundColor: "white", borderRadius: "20px",
                        padding: "32px", boxShadow: "0 10px 30px rgba(0,0,0,0.07)"
                    }}>
                        <h5 style={{ fontWeight: "700", color: "#1e3c72", marginBottom: "24px" }}>
                            Change Password
                        </h5>

                        {/* Show/Hide toggle */}
                        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "16px" }}>
                            <button onClick={() => setShowPasswords(!showPasswords)}
                                style={{
                                    background: "none", border: "none",
                                    color: "#4f46e5", fontWeight: "600",
                                    fontSize: "13px", cursor: "pointer"
                                }}>
                                {showPasswords ? "🙈 Hide" : "👁️ Show"} Passwords
                            </button>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                            {[
                                { label: "Current Password", value: oldPassword, setter: setOldPassword, placeholder: "Enter current password" },
                                { label: "New Password", value: newPassword, setter: setNewPassword, placeholder: "Enter new password (min 6 chars)" },
                                { label: "Confirm New Password", value: confirmPassword, setter: setConfirmPassword, placeholder: "Confirm new password" },
                            ].map((field, i) => (
                                <div key={i}>
                                    <label style={{
                                        fontWeight: "600", fontSize: "14px",
                                        color: "#374151", display: "block", marginBottom: "6px"
                                    }}>
                                        {field.label}
                                    </label>
                                    <input
                                        type={showPasswords ? "text" : "password"}
                                        placeholder={field.placeholder}
                                        value={field.value}
                                        onChange={(e) => field.setter(e.target.value)}
                                        style={inputStyle}
                                        onFocus={(e) => e.target.style.borderColor = "#1e3c72"}
                                        onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
                                    />
                                </div>
                            ))}
                        </div>

                        {/* Password strength */}
                        {newPassword && (
                            <div style={{ marginTop: "12px" }}>
                                <div style={{
                                    height: "4px", borderRadius: "4px",
                                    backgroundColor: "#e2e8f0", marginBottom: "6px"
                                }}>
                                    <div style={{
                                        height: "100%", borderRadius: "4px",
                                        width: newPassword.length < 6 ? "30%" : newPassword.length < 10 ? "65%" : "100%",
                                        backgroundColor: newPassword.length < 6 ? "#ef4444" : newPassword.length < 10 ? "#f59e0b" : "#22c55e",
                                        transition: "0.3s"
                                    }}></div>
                                </div>
                                <small style={{
                                    color: newPassword.length < 6 ? "#ef4444" : newPassword.length < 10 ? "#f59e0b" : "#22c55e",
                                    fontWeight: "600"
                                }}>
                                    {newPassword.length < 6 ? "Weak" : newPassword.length < 10 ? "Medium" : "Strong"} password
                                </small>
                            </div>
                        )}

                        {/* Match indicator */}
                        {confirmPassword && (
                            <div style={{ marginTop: "8px" }}>
                                <small style={{
                                    color: newPassword === confirmPassword ? "#22c55e" : "#ef4444",
                                    fontWeight: "600"
                                }}>
                                    {newPassword === confirmPassword ? "✅ Passwords match" : "❌ Passwords do not match"}
                                </small>
                            </div>
                        )}

                        <button onClick={handleChangePassword}
                            style={{
                                width: "100%", padding: "13px", marginTop: "24px",
                                background: "linear-gradient(135deg, #1e3c72, #4e73df)",
                                color: "white", border: "none",
                                borderRadius: "12px", fontWeight: "700",
                                fontSize: "16px", cursor: "pointer",
                                boxShadow: "0 8px 20px rgba(30,60,114,0.3)"
                            }}>
                            🔒 Change Password
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}

export default Profile;