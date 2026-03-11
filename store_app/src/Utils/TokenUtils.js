// ✅ Check if JWT token is expired
export const isTokenExpired = (token) => {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp < Date.now() / 1000;
    } catch (e) {
        return true;
    }
};

// ✅ Get token — returns null if missing or expired
export const getValidToken = () => {
    const loginInfo = JSON.parse(localStorage.getItem("loginInfo"));
    if (!loginInfo?.token) return null;
    if (isTokenExpired(loginInfo.token)) {
        localStorage.removeItem("loginInfo");
        localStorage.removeItem("cartItems");
        return null;
    }
    return loginInfo.token;
};

// ✅ Clear session
export const clearSession = () => {
    localStorage.removeItem("loginInfo");
    localStorage.removeItem("cartItems");
};