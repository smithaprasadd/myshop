import { useNavigate, useSearchParams } from "react-router-dom";
import { FaTimesCircle } from "react-icons/fa";

const PaymentCancel = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <div className="container mx-auto px-4 py-20 max-w-2xl text-center">
      <div className="bg-white rounded-lg shadow-xl p-12">
        <FaTimesCircle className="mx-auto text-red-500 mb-6" size={100} />
        
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          Payment Cancelled
        </h1>
        
        <p className="text-xl text-gray-600 mb-8">
          Your payment was not completed. No charges were made.
        </p>

        {orderId && (
          <p className="text-gray-500 mb-8">
            Order ID: <span className="font-mono font-semibold">{orderId}</span>
          </p>
        )}

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
          <p className="text-yellow-800">
            Your order has been created but payment is pending.<br />
            You can try again or contact support if you need assistance.
          </p>
        </div>

        <div className="flex gap-4 justify-center">
          <button
            onClick={() => navigate("/checkout")}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
          
          <button
            onClick={() => navigate("/cart")}
            className="bg-gray-200 text-gray-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            Back to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancel;
