import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false); // ✅ Mobile menu state

  useEffect(() => {
    const updateCartCount = () => {
      const cartItems = JSON.parse(localStorage.getItem("cartItems")) || [];
      setCartCount(cartItems.length);
    };
    updateCartCount();
    window.addEventListener("storage", updateCartCount);
    const interval = setInterval(updateCartCount, 500);
    return () => {
      window.removeEventListener("storage", updateCartCount);
      clearInterval(interval);
    };
  }, []);

  // ✅ Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  if (location.pathname === "/login" ||
    location.pathname === "/register" ||
    location.pathname === "/invoice" ||
    location.pathname === "/forgot-password") {
    return null;
  }

  const loginInfo = localStorage.getItem("loginInfo");
  const userType = loginInfo ? JSON.parse(loginInfo).userType : null;

  const links = {
    seller: [
      { to: "Dashboard", name: " Home" },
      { to: "profile", name: "👤 Profile" },
      { to: "/add", name: "Add Product" },
      { to: "/view", name: "View Products" },
      { to: "/compare", name: "Compare" },
      { to: "/help", name: "Help" },
    ],
    customer: [
      { to: "Dashboard", name: " Home" },
      { to: "profile", name: "👤 Profile" },
      { to: "/view", name: "View Products" },
      { to: "/orders", name: "My Orders" },
      { to: "/compare", name: "Compare" },
      { to: "/help", name: "Help" },
    ],
    admin: [
      { to: "Dashboard", name: " Home" },
      { to: "profile", name: "👤 Profile" },
      { to: "/admin", name: "Admin Panel" },
      { to: "/add", name: "Add Product" },
      { to: "/view", name: "View Products" },
      { to: "/compare", name: "Compare" },
      { to: "/help", name: "Help" },
    ]
  };

  const handleLogout = () => {
    localStorage.removeItem("loginInfo");
    localStorage.removeItem("cartItems");
    toast.success("Logged out successfully!");
    setTimeout(() => { window.location.href = "/login"; }, 1000);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setMenuOpen(false);
    }
  };

  return (
    <>
      <style>{`
        @media (max-width: 768px) {
          .header-links { display: none !important; }
          .header-search { display: none !important; }
          .hamburger { display: flex !important; }
          .mobile-menu {
            display: ${menuOpen ? 'flex' : 'none'} !important;
            flex-direction: column;
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: white;
            z-index: 999;
            padding: 80px 30px 30px;
            gap: 12px;
            overflow-y: auto;
          }
          .mobile-close-btn {
            position: fixed;
            top: 20px; right: 20px;
            z-index: 1000;
          }
        }
        @media (min-width: 769px) {
          .hamburger { display: none !important; }
          .mobile-menu { display: none !important; }
        }
      `}</style>

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "14px 24px",
        background: "linear-gradient(135deg, #f8f9fc, #eef2f7)",
        borderBottom: "1px solid #e2e8f0",
        position: "sticky",
        top: 0,
        zIndex: 100,
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
      }}>

        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <img
            src="https://cdn-icons-png.flaticon.com/512/3081/3081559.png"
            alt="Store Logo" width="40px" height="40px"
            style={{ objectFit: "contain" }}
          />
          <h5 style={{ margin: 0, fontWeight: "700", color: "#1e3c72", fontSize: "18px" }}>
            My Store
          </h5>
        </div>

        {/* ✅ Desktop Search */}
        {userType && (
          <form className="header-search" onSubmit={handleSearch}
            style={{ width: "35%", display: "flex" }}>
            <div style={{
              display: "flex", alignItems: "center", width: "100%",
              backgroundColor: "white", borderRadius: "25px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              padding: "6px 16px", gap: "8px"
            }}>
              <span style={{ color: "#94a3b8" }}>🔍</span>
              <input type="text" value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                style={{
                  border: "none", outline: "none", width: "100%",
                  background: "transparent", fontSize: "14px"
                }} />
              {searchQuery && (
                <span onClick={() => setSearchQuery("")}
                  style={{ cursor: "pointer", color: "#94a3b8", fontWeight: "bold" }}>
                  ×
                </span>
              )}
            </div>
          </form>
        )}

        {/* ✅ Desktop Links */}
        <div className="header-links" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {userType && links[userType]?.map((link, i) => (
            <Link key={i} to={link.to}
              style={{
                color: location.pathname === link.to ? "#1e3c72" : "#334155",
                padding: "6px 12px", borderRadius: "20px",
                textDecoration: "none", fontWeight: "600", fontSize: "14px",
                backgroundColor: location.pathname === link.to ? "#eef2ff" : "transparent",
                transition: "0.2s"
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = "#e2e8f0"}
              onMouseLeave={(e) => e.target.style.backgroundColor = location.pathname === link.to ? "#eef2ff" : "transparent"}
            >
              {link.name}
            </Link>
          ))}

          {userType === "customer" && (
            <Link to="/cart" style={{ position: "relative", textDecoration: "none" }}>
              <span style={{ fontSize: "22px" }}>🛒</span>
              {cartCount > 0 && (
                <span style={{
                  position: "absolute", top: "-8px", right: "-8px",
                  backgroundColor: "#ef4444", color: "white",
                  borderRadius: "50%", width: "18px", height: "18px",
                  fontSize: "11px", display: "flex",
                  alignItems: "center", justifyContent: "center", fontWeight: "700"
                }}>{cartCount}</span>
              )}
            </Link>
          )}

          {userType && (
            <button onClick={handleLogout}
              style={{
                backgroundColor: "#1e3c72", color: "white",
                borderRadius: "25px", padding: "7px 18px",
                border: "none", fontWeight: "600", fontSize: "14px",
                cursor: "pointer"
              }}>
              Logout
            </button>
          )}
        </div>

        {/* ✅ Hamburger Button — Mobile Only */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>

          {/* Cart icon on mobile */}
          {userType === "customer" && (
            <Link to="/cart" className="hamburger"
              style={{ position: "relative", textDecoration: "none" }}>
              <span style={{ fontSize: "22px" }}>🛒</span>
              {cartCount > 0 && (
                <span style={{
                  position: "absolute", top: "-8px", right: "-8px",
                  backgroundColor: "#ef4444", color: "white",
                  borderRadius: "50%", width: "18px", height: "18px",
                  fontSize: "11px", display: "flex",
                  alignItems: "center", justifyContent: "center", fontWeight: "700"
                }}>{cartCount}</span>
              )}
            </Link>
          )}

          <button
            className="hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: "none", border: "none",
              cursor: "pointer", padding: "4px",
              display: "flex", flexDirection: "column",
              gap: "5px"
            }}>
            <span style={{
              display: "block", width: "24px", height: "2px",
              backgroundColor: "#1e3c72",
              transition: "0.3s",
              transform: menuOpen ? "rotate(45deg) translate(5px, 5px)" : "none"
            }}></span>
            <span style={{
              display: "block", width: "24px", height: "2px",
              backgroundColor: "#1e3c72",
              opacity: menuOpen ? 0 : 1, transition: "0.3s"
            }}></span>
            <span style={{
              display: "block", width: "24px", height: "2px",
              backgroundColor: "#1e3c72",
              transition: "0.3s",
              transform: menuOpen ? "rotate(-45deg) translate(5px, -5px)" : "none"
            }}></span>
          </button>
        </div>
      </div>

      {/* ✅ Mobile Menu */}
      <div className="mobile-menu">

        {/* Close button */}
        <button
          className="mobile-close-btn"
          onClick={() => setMenuOpen(false)}
          style={{
            background: "#f1f5f9", border: "none",
            borderRadius: "50%", width: "40px", height: "40px",
            fontSize: "20px", cursor: "pointer", color: "#1e3c72"
          }}>
          ×
        </button>

        <button
          onClick={() => navigate('/dashboard')}
          style={{
            background: "linear-gradient(135deg, #1e3c72, #4e73df)",
            color: "white", border: "none",
            borderRadius: "25px", padding: "10px 24px",
            fontWeight: "600", cursor: "pointer"
          }}>
          🏠 Go to Dashboard
        </button>

        {/* Logo in menu */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
          <img src="https://cdn-icons-png.flaticon.com/512/3081/3081559.png"
            alt="logo" width="35px" />
          <h5 style={{ margin: 0, fontWeight: "700", color: "#1e3c72" }}>My Store</h5>
        </div>

        {/* Mobile Search */}
        {userType && (
          <form onSubmit={handleSearch}>
            <div style={{
              display: "flex", alignItems: "center",
              backgroundColor: "#f8fafc", borderRadius: "15px",
              border: "1px solid #e2e8f0", padding: "10px 16px",
              gap: "8px", marginBottom: "10px"
            }}>
              <span>🔍</span>
              <input type="text" value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                style={{
                  border: "none", outline: "none",
                  background: "transparent", width: "100%", fontSize: "15px"
                }} />
            </div>
          </form>
        )}

        {/* Mobile Nav Links */}
        {userType && links[userType]?.map((link, i) => (
          <Link key={i} to={link.to}
            style={{
              textDecoration: "none",
              padding: "14px 16px",
              borderRadius: "15px",
              fontWeight: "600",
              fontSize: "16px",
              backgroundColor: location.pathname === link.to ? "#eef2ff" : "#f8fafc",
              color: location.pathname === link.to ? "#1e3c72" : "#334155",
              display: "block"
            }}>
            {link.name}
          </Link>
        ))}

        {/* Logout */}
        {userType && (
          <button onClick={handleLogout}
            style={{
              backgroundColor: "#1e3c72", color: "white",
              borderRadius: "15px", padding: "14px",
              border: "none", fontWeight: "600",
              fontSize: "16px", cursor: "pointer",
              marginTop: "10px", width: "100%"
            }}>
            Logout
          </button>
        )}
      </div>
    </>
  );
}

export default Header;