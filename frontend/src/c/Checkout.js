import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaShoppingCart, FaLock } from "react-icons/fa";
import { loadStripe } from "@stripe/stripe-js";

// Initialize Stripe
const stripePromise = loadStripe(
  process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || "pk_test_51T6oSjATazzH4tVhmhqfKao0toFtRDfMewrVB1iELXFV7fOspuETN5rsBgpOeI0f4ExhjNGXkf4RxjKAZdWE7bzN00xMnRQsXs"
);

const Checkout = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const userInfo = JSON.parse(localStorage.getItem("userInfo"));
  const token = userInfo?.token;
  const user = userInfo?.user;

  // Demo mode - set to true to skip Stripe and go directly to success page
  const DEMO_MODE = false;

  // Form state
  const [formData, setFormData] = useState({
    email: user?.email || "",
    address: "",
    city: "",
    state: "",
    country: "India",
    pinCode: "",
    phoneNo: "",
  });

  // =============================
  // FETCH CART
  // =============================
  useEffect(() => {
    const fetchCart = async () => {
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const { data } = await axios.get("http://localhost:4000/api/v1/cart/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!data.cart?.cartItems || data.cart.cartItems.length === 0) {
          navigate("/cart");
          return;
        }

        setCart(data.cart);
      } catch (error) {
        console.error("Error fetching cart:", error);
        navigate("/cart");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [token, navigate]);

  // =============================
  // HANDLE INPUT CHANGE
  // =============================
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // =============================
  // CALCULATE TOTALS
  // =============================
  const calculateSubtotal = () => {
    if (!cart?.cartItems) return 0;
    return cart.cartItems.reduce((total, item) => {
      return total + parseFloat(item.price) * parseInt(item.quantity);
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const tax = subtotal * 0.18;
  const shipping = 50;
  const total = subtotal + tax + shipping;

  // =============================
  // HANDLE CHECKOUT
  // =============================
  const handleCheckout = async (e) => {
    e.preventDefault();

    // Validate form
    if (!formData.email) {
      alert("Please enter your email address");
      return;
    }
    
    if (!formData.address || !formData.city || !formData.state || !formData.pinCode || !formData.phoneNo) {
      alert("Please fill in all required shipping fields");
      return;
    }

    // Validate cart
    if (!cart?.cartItems || cart.cartItems.length === 0) {
      alert("Your cart is empty");
      navigate("/cart");
      return;
    }

    setProcessing(true);

    try {
      console.log("Step 1: Creating order...");
      
      // Step 1: Create order
      const orderData = {
        shippingInfo: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          pinCode: parseInt(formData.pinCode),
          phoneNo: parseInt(formData.phoneNo),
        },
        orderItems: cart.cartItems.map((item) => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          product: item.product,
        })),
        paymentInfo: {
          status: "Pending",
        },
        itemsPrice: subtotal,
        taxPrice: tax,
        shippingPrice: shipping,
        totalPrice: total,
      };

      const { data: orderResponse } = await axios.post(
        "http://localhost:4000/api/v1/order/new",
        orderData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const orderId = orderResponse.order._id;
      console.log("Order created successfully:", orderId);

      // DEMO MODE: Skip Stripe and go directly to success
      if (DEMO_MODE) {
        console.log("Demo mode: Skipping Stripe, marking as paid...");
        
        // Update payment status to paid
        await axios.get(
          `http://localhost:4000/api/v1/payment/success?orderId=${orderId}`
        );
        
        // Redirect to success page
        navigate(`/payment/success?orderId=${orderId}`);
        return;
      }

      console.log("Step 2: Creating Stripe checkout session...");
      console.log("Sending orderId to backend:", orderId);
      
      // Step 2: Create Stripe checkout session
      const { data: sessionData } = await axios.post(
        "http://localhost:4000/api/v1/payment/create-checkout-session",
        { orderId: orderId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Stripe session response:", sessionData);

      // Validate session data
      if (!sessionData.success) {
        throw new Error("Failed to create payment session");
      }

      if (!sessionData.sessionId) {
        throw new Error("No session ID received from server");
      }

      console.log("Session ID received:", sessionData.sessionId);
      console.log("Step 3: Redirecting to Stripe checkout...");

      // Step 3: Redirect to Stripe
      const stripe = await stripePromise;
      
      if (!stripe) {
        throw new Error("Stripe failed to load. Please refresh the page and try again.");
      }

      console.log("Stripe loaded successfully, redirecting...");

      // Try redirectToCheckout first
      const { error } = await stripe.redirectToCheckout({
        sessionId: sessionData.sessionId,
      });

      if (error) {
        console.error("Stripe redirect error:", error);
        
        // Fallback: Try using session URL if available
        if (sessionData.url) {
          console.log("Trying fallback redirect to:", sessionData.url);
          window.location.href = sessionData.url;
          return;
        }
        
        throw new Error(error.message || "Payment redirect failed");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      
      // Show user-friendly error message
      let errorMessage = "Checkout failed. Please try again.";
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      alert(errorMessage);
      setProcessing(false);
    }
  };

  // =============================
  // LOADING STATE
  // =============================
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT SIDE - SHIPPING FORM */}
        <div className="lg:col-span-2">
          <form onSubmit={handleCheckout} className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Shipping Information</h2>

            {/* Email */}
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="your@email.com"
              />
            </div>

            {/* Address */}
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">
                Delivery Address *
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Street address, apartment, suite, etc."
              />
            </div>

            {/* City and State */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  City *
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  State *
                </label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="State"
                />
              </div>
            </div>

            {/* PIN Code and Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  PIN Code *
                </label>
                <input
                  type="text"
                  name="pinCode"
                  value={formData.pinCode}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{6}"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="123456"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phoneNo"
                  value={formData.phoneNo}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{10}"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="9876543210"
                />
              </div>
            </div>

            {/* Country */}
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">
                Country
              </label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100"
                readOnly
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={processing}
              className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold text-lg flex items-center justify-center gap-3 hover:bg-blue-700 hover:shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {processing ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Processing...
                </>
              ) : (
                <>
                  <FaLock />
                  Pay Now - ₹{total.toFixed(2)}
                </>
              )}
            </button>

            <p className="text-center text-gray-500 text-sm mt-4">
              🔒 Secure payment powered by Stripe
            </p>
          </form>
        </div>

        {/* RIGHT SIDE - ORDER SUMMARY */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <FaShoppingCart />
              Order Summary
            </h2>

            {/* Product List */}
            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
              {cart?.cartItems.map((item) => (
                <div key={item.product} className="flex gap-3 pb-4 border-b border-gray-200">
                  <img
                    src={`http://localhost:4000${item.image}`}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div className="flex-grow">
                    <h4 className="font-semibold text-gray-800 text-sm">{item.name}</h4>
                    <p className="text-gray-600 text-sm">Qty: {item.quantity}</p>
                    <p className="text-blue-600 font-bold">₹{item.price}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
