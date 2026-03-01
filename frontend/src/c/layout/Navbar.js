import { useEffect, useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import "./Navbar.css";

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const storedData = JSON.parse(localStorage.getItem("userInfo"));
    if (storedData?.user) {
      setUser(storedData.user);
    }
  }, []);

  const logoutHandler = () => {
    localStorage.removeItem("userInfo");
    window.location.href = "/login";
  };

  return (
    <nav className="navbar">
      <h2 className="logo">MyShop</h2>

      <div className="nav-right">
        {user ? (
          <div className="nav-user-wrapper">
            <div
              className="nav-user"
              onClick={() => setOpen(!open)}
            >
              <FaUserCircle size={26} />
              <span>{user.name}</span>

              {user.role === "admin" && (
                <span className="admin-badge">👑 Admin</span>
              )}
            </div>

            {open && (
              <div className="dropdown">
                <a href="/account">Profile</a>

                {/* ✅ ADMIN LINKS — MUST BE HERE */}
                {user.role === "admin" && (
                  <>
                    <a href="/admin/dashboard">Dashboard</a>
                    <a href="/admin/products">Manage Products</a>
                    <a href="/admin/product/new">Add Product</a>
                  </>
                )}

                <button onClick={logoutHandler}>
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <a href="/login" className="login-link">Login</a>
        )}
      </div>
    </nav>
  );
};

export default Navbar;