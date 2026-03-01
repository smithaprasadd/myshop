import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./c/layout/Navbar";
import Header from "./c/layout/Header";
import Footer from "./c/layout/Footer";

import Home from "./c/Home";
import Products from "./c/Products";
import ProductDetails from "./c/ProductDetails";
import Cart from "./c/Cart";
import Login from "./c/Login";
import Register from "./c/Register";
import Profile from "./c/Profile";
import ForgotPassword from "./c/ForgotPassword";
import ResetPassword from "./c/ResetPassword";
// Admin
import AdminProducts from "./c/admin/AdminProducts";
import EditProduct from "./c/admin/EditProduct";
import AddProduct from "./c/admin/AddProduct";

function App() {
  return (
    <Router>
      <Navbar />
      <Header />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/account" element={<Profile />} />
<Route path="/password/forgot" element={<ForgotPassword />} />
<Route path="/password/reset/:token" element={<ResetPassword />} />
        {/* Admin Routes */}
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/admin/product/new" element={<AddProduct />} />
        <Route path="/admin/product/:id" element={<EditProduct />} />
      </Routes>

      <Footer />
    </Router>
  );
}

export default App;