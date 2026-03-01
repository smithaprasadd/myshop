import { useEffect, useState } from "react";
import axios from "axios";
import "./Auth.css";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const storedData = JSON.parse(localStorage.getItem("userInfo"));

    if (storedData?.user) {
      setUser(storedData.user);
      fetchMyOrders(storedData.token);
    }
  }, []);

  const fetchMyOrders = async (token) => {
    try {
      const { data } = await axios.get(
        "http://localhost:4000/api/v1/orders/me",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setOrders(data.orders);

    } catch (error) {
      console.log("Orders error:", error.response?.data);
    }
  };

  return (
    <div className="authPage">
      <div className="authBox">
        <h2>My Profile</h2>

        {user && (
          <>
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
          </>
        )}

        <hr />

        <h3>My Orders</h3>

        {orders.length === 0 ? (
          <p>No orders yet 😌</p>
        ) : (
          orders.map((order) => (
            <div key={order._id} className="orderCard">
              <p><strong>Order ID:</strong> {order._id}</p>
              <p><strong>Status:</strong> {order.orderStatus}</p>
              <p><strong>Total:</strong> ₹{order.totalPrice}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Profile;