import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";

const OrderSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");

  useEffect(() => {
    // Call payment success endpoint to update order
    const updatePaymentStatus = async () => {
      if (orderId) {
        try {
          await fetch(
            `http://localhost:4000/api/v1/payment/success?orderId=${orderId}`
          );
        } catch (error) {
          console.error("Error updating payment status:", error);
        }
      }
    };

    updatePaymentStatus();
  }, [orderId]);

  return (
    <div className="container mx-auto px-4 py-20 max-w-2xl text-center">
      <div className="bg-white rounded-lg shadow-xl p-12">
        <FaCheckCircle className="mx-auto text-green-500 mb-6" size={100} />
        
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          Order Placed Successfully!
        </h1>
        
        <p className="text-xl text-gray-600 mb-2">
          Thank you for your purchase
        </p>
        
        {orderId && (
          <p className="text-gray-500 mb-8">
            Order ID: <span className="font-mono font-semibold">{orderId}</span>
          </p>
        )}

        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
          <p className="text-green-800">
            ✓ Payment confirmed<br />
            ✓ Order is being processed<br />
            ✓ You will receive an email confirmation shortly
          </p>
        </div>

        <div className="flex gap-4 justify-center">
          <button
            onClick={() => navigate("/products")}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Continue Shopping
          </button>
          
          <button
            onClick={() => navigate("/orders/me")}
            className="bg-gray-200 text-gray-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            View Orders
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
