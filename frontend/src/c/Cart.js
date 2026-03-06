import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaTrash, FaMinus, FaPlus, FaShoppingCart } from "react-icons/fa";
import axios from "axios";

const Cart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  const userInfo = JSON.parse(localStorage.getItem("userInfo"));
  const token = userInfo?.token;

  // =============================
  // FETCH CART
  // =============================
  useEffect(() => {
    const fetchCart = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await axios.get("http://localhost:4000/api/v1/cart/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setCart(data.cart);
      } catch (error) {
        console.error("Error fetching cart:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [token]);

  // =============================
  // UPDATE QUANTITY
  // =============================
  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      const { data } = await axios.put(
        "http://localhost:4000/api/v1/cart/update",
        {
          productId,
          quantity: newQuantity,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCart(data.cart);
    } catch (error) {
      console.error("Error updating quantity:", error);
      alert(error.response?.data?.message || "Error updating quantity");
    }
  };

  // =============================
  // REMOVE FROM CART
  // =============================
  const removeFromCart = async (productId) => {
    try {
      const { data } = await axios.delete(
        `http://localhost:4000/api/v1/cart/remove/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCart(data.cart);
      alert("Item removed from cart");
    } catch (error) {
      console.error("Error removing item:", error);
      alert(error.response?.data?.message || "Error removing item");
    }
  };

  // =============================
  // CALCULATE TOTALS
  // =============================
  const calculateSubtotal = () => {
    if (!cart?.cartItems || cart.cartItems.length === 0) return 0;
    return cart.cartItems.reduce((total, item) => {
      return total + parseFloat(item.price) * parseInt(item.quantity);
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const tax = subtotal * 0.18; // 18% tax
  const shipping = subtotal > 0 ? 50 : 0;
  const total = subtotal + tax + shipping;

  // =============================
  // UI STATES
  // =============================
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-4xl text-center">
        <FaShoppingCart className="mx-auto text-gray-300 mb-4" size={80} />
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Your Cart is Empty</h2>
        <p className="text-gray-600 mb-6">Please login to view your cart</p>
        <button
          onClick={() => navigate("/login")}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Login
        </button>
      </div>
    );
  }

  if (!cart?.cartItems || cart.cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-4xl text-center">
        <FaShoppingCart className="mx-auto text-gray-300 mb-4" size={80} />
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Your Cart is Empty</h2>
        <p className="text-gray-600 mb-6">Start shopping to add items to your cart</p>
        <button
          onClick={() => navigate("/products")}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* CART ITEMS */}
        <div className="lg:col-span-2 space-y-4">
          {cart.cartItems.map((item) => (
            <div
              key={item.product}
              className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow"
            >
              <div className="flex gap-4">
                {/* Product Image */}
                <div className="w-24 h-24 flex-shrink-0">
                  <img
                    src={`http://localhost:4000${item.image}`}
                    alt={item.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>

                {/* Product Details */}
                <div className="flex-grow">
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">
                    {item.name}
                  </h3>
                  <p className="text-xl font-bold text-blue-600 mb-3">
                    ₹{item.price}
                  </p>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        updateQuantity(item.product, item.quantity - 1)
                      }
                      className="w-8 h-8 rounded-full border-2 border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-500 transition-colors flex items-center justify-center"
                    >
                      <FaMinus size={12} />
                    </button>
                    <span className="text-lg font-semibold w-8 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.product, item.quantity + 1)
                      }
                      className="w-8 h-8 rounded-full border-2 border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-500 transition-colors flex items-center justify-center"
                    >
                      <FaPlus size={12} />
                    </button>
                  </div>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removeFromCart(item.product)}
                  className="text-red-500 hover:text-red-700 transition-colors p-2"
                  title="Remove from cart"
                >
                  <FaTrash size={20} />
                </button>
              </div>

              {/* Item Subtotal */}
              <div className="mt-3 pt-3 border-t border-gray-200 text-right">
                <span className="text-gray-600">Subtotal: </span>
                <span className="text-lg font-bold text-gray-800">
                  ₹{(parseFloat(item.price) * parseInt(item.quantity)).toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* ORDER SUMMARY */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Order Summary
            </h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax (18%)</span>
                <span className="font-semibold">₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="font-semibold">₹{shipping.toFixed(2)}</span>
              </div>
              <hr className="border-gray-200" />
              <div className="flex justify-between text-xl font-bold text-gray-800">
                <span>Total</span>
                <span className="text-blue-600">₹{total.toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={() => navigate("/checkout")}
              className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              Proceed to Checkout
            </button>

            <button
              onClick={() => navigate("/products")}
              className="w-full mt-3 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;