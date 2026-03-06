import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaBox, FaShippingFast, FaCheckCircle } from "react-icons/fa";

const MyOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const userInfo = JSON.parse(localStorage.getItem("userInfo"));
  const token = userInfo?.token;

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchOrders();
  }, [token, navigate]);

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get("http://localhost:4000/api/v1/orders/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(data.orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      alert(error.response?.data?.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Processing":
        return <FaBox className="text-yellow-600" size={20} />;
      case "Shipped":
        return <FaShippingFast className="text-blue-600" size={20} />;
      case "Delivered":
        return <FaCheckCircle className="text-green-600" size={20} />;
      default:
        return <FaBox className="text-gray-600" size={20} />;
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Processing: "bg-yellow-100 text-yellow-800 border-yellow-300",
      Shipped: "bg-blue-100 text-blue-800 border-blue-300",
      Delivered: "bg-green-100 text-green-800 border-green-300",
    };

    return badges[status] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-lg shadow-md">
          <FaBox className="mx-auto text-gray-300 mb-4" size={80} />
          <p className="text-xl text-gray-600 mb-4">You haven't placed any orders yet</p>
          <button
            onClick={() => navigate("/products")}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-lg shadow-md overflow-hidden">
              {/* Order Header */}
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                <div className="flex flex-wrap justify-between items-center gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Order ID</p>
                    <p className="font-mono font-semibold text-gray-900">
                      #{order._id.substring(0, 12)}...
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Order Date</p>
                    <p className="font-semibold text-gray-900">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Amount</p>
                    <p className="font-bold text-blue-600 text-xl">₹{order.totalPrice}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(order.orderStatus)}
                    <span
                      className={`px-4 py-2 inline-flex text-sm font-semibold rounded-full border ${getStatusBadge(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="px-6 py-4">
                <h3 className="font-semibold text-gray-800 mb-3">Order Items</h3>
                <div className="space-y-3">
                  {order.orderItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4 pb-3 border-b border-gray-100 last:border-0">
                      <img
                        src={`http://localhost:4000${item.image}`}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-grow">
                        <p className="font-semibold text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-600">
                          Quantity: {item.quantity} × ₹{item.price}
                        </p>
                      </div>
                      <p className="font-bold text-gray-900">
                        ₹{(parseFloat(item.price) * parseInt(item.quantity)).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping Info */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-2">Delivery Address</h3>
                <p className="text-sm text-gray-700">
                  {order.shippingInfo.address}, {order.shippingInfo.city}
                  <br />
                  {order.shippingInfo.state}, {order.shippingInfo.country} - {order.shippingInfo.pinCode}
                  <br />
                  Phone: {order.shippingInfo.phoneNo}
                </p>
              </div>

              {/* Delivery Status */}
              {order.orderStatus === "Delivered" && order.deliveredAt && (
                <div className="px-6 py-3 bg-green-50 border-t border-green-200">
                  <p className="text-sm text-green-800">
                    ✓ Delivered on {new Date(order.deliveredAt).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
