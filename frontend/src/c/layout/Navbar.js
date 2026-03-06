import { useEffect, useState } from "react";
import { FaUserCircle, FaShoppingCart, FaSearch } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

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

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchTerm.trim())}`);
      setSearchTerm("");
    }
  };

  return (
    <nav className="navbar bg-base-100 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto w-full px-4">
        <div className="flex justify-between items-center py-3 gap-4">
          {/* Logo */}
          <Link to="/" className="text-2xl font-bold text-primary hover:scale-105 transition-transform flex-shrink-0">
            🛍️ MyShop
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-grow max-w-md mx-4">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-blue-600 transition-colors"
              >
                <FaSearch size={18} />
              </button>
            </div>
          </form>

          {/* Navigation Links */}
          <div className="hidden md:flex gap-6 items-center flex-shrink-0">
            <Link to="/" className="btn btn-ghost btn-sm">Home</Link>
            <Link to="/products" className="btn btn-ghost btn-sm">Products</Link>
            <Link to="/cart" className="btn btn-ghost btn-sm gap-2">
              <FaShoppingCart size={18} />
              Cart
            </Link>
          </div>

          {/* User Section */}
          <div className="flex items-center gap-4 flex-shrink-0">
            {user ? (
              <div className="dropdown dropdown-end">
                <label
                  tabIndex={0}
                  className="btn btn-ghost gap-2 hover:bg-base-200"
                  onClick={() => setOpen(!open)}
                >
                  <FaUserCircle size={24} className="text-primary" />
                  <span className="hidden md:inline">{user.name}</span>
                  {user.role === "admin" && (
                    <span className="badge badge-warning badge-sm">Admin</span>
                  )}
                </label>

                {open && (
                  <ul
                    tabIndex={0}
                    className="dropdown-content menu p-2 shadow-lg bg-base-100 rounded-box w-52 mt-2"
                  >
                    <li>
                      <Link to="/account">Profile</Link>
                    </li>
                    <li>
                      <Link to="/orders/me">My Orders</Link>
                    </li>

                    {user.role === "admin" && (
                      <>
                        <li>
                          <Link to="/admin/dashboard">Dashboard</Link>
                        </li>
                        <li>
                          <Link to="/admin/products">Manage Products</Link>
                        </li>
                        <li>
                          <Link to="/admin/orders">Manage Orders</Link>
                        </li>
                        <li>
                          <Link to="/admin/product/new">Add Product</Link>
                        </li>
                      </>
                    )}

                    <li>
                      <button onClick={logoutHandler} className="text-error">
                        Logout
                      </button>
                    </li>
                  </ul>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                Login
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex justify-center gap-4 pb-3">
          <Link to="/" className="btn btn-ghost btn-xs">Home</Link>
          <Link to="/products" className="btn btn-ghost btn-xs">Products</Link>
          <Link to="/cart" className="btn btn-ghost btn-xs gap-1">
            <FaShoppingCart size={14} />
            Cart
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;