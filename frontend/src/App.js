import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./c/layout/Navbar";
import Footer from "./c/layout/Footer";

import Home from "./c/Home";
import Products from "./c/Products";
import ProductDetails from "./c/ProductDetails";
import Cart from "./c/Cart";
import Checkout from "./c/Checkout";
import OrderSuccess from "./c/OrderSuccess";
import PaymentCancel from "./c/PaymentCancel";
import MyOrders from "./c/MyOrders";
import Login from "./c/Login";
import Register from "./c/Register";
import Profile from "./c/Profile";
import ForgotPassword from "./c/ForgotPassword";
import ResetPassword from "./c/ResetPassword";
// Admin
import AdminProducts from "./c/admin/AdminProducts";
import AdminOrders from "./c/admin/AdminOrders";
import EditProduct from "./c/admin/EditProduct";
import AddProduct from "./c/admin/AddProduct";

function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-base-200">
        <Navbar />

        <main className="flex-grow">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/payment/success" element={<OrderSuccess />} />
            <Route path="/payment/cancel" element={<PaymentCancel />} />
            <Route path="/orders/me" element={<MyOrders />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/account" element={<Profile />} />
            <Route path="/password/forgot" element={<ForgotPassword />} />
            <Route path="/password/reset/:token" element={<ResetPassword />} />
            {/* Admin Routes */}
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/product/new" element={<AddProduct />} />
            <Route path="/admin/product/:id" element={<EditProduct />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;