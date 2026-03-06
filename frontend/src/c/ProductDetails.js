import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaShoppingCart, FaMinus, FaPlus } from "react-icons/fa";
import axios from "axios";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  // ✅ Get user & token correctly
  const userInfo = JSON.parse(localStorage.getItem("userInfo"));
  const user = userInfo?.user;
  const token = userInfo?.token;

  // =============================
  // FETCH PRODUCT
  // =============================
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(
          `http://localhost:4000/api/v1/product/${id}`
        );

        const data = await res.json();
        setProduct(data.product);
      } catch (error) {
        console.error("Fetch error:", error);
      }

      setLoading(false);
    };

    fetchProduct();
  }, [id]);

  // =============================
  // ADD TO CART
  // =============================
  const handleAddToCart = async () => {
    if (!token) {
      alert("Please login to add items to cart");
      navigate("/login");
      return;
    }

    try {
      await axios.post(
        "http://localhost:4000/api/v1/cart/add",
        {
          productId: product._id,
          quantity: quantity,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(`Added ${quantity} item(s) to cart! 🛒`);
      setQuantity(1); // Reset quantity after adding

    } catch (error) {
      console.error("Cart Error:", error.response?.data);
      alert(error.response?.data?.message || "Error adding to cart");
    }
  };

  // =============================
  // DELETE PRODUCT (ADMIN)
  // =============================
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    try {
      const res = await fetch(
        `http://localhost:4000/api/v1/admin/product/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (data.success) {
        alert("Product deleted successfully");
        navigate("/products");
      } else {
        alert(data.message || "Delete failed");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Something went wrong");
    }
  };

  // =============================
  // EDIT PRODUCT
  // =============================
  const handleEdit = () => {
    navigate(`/admin/product/${id}`);
  };

  // =============================
  // QUANTITY HANDLERS
  // =============================
  const decreaseQuantity = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const increaseQuantity = () => {
    if (quantity < product.stock) setQuantity(quantity + 1);
  };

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

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold text-error">Product not found</h2>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* LEFT SIDE - IMAGE */}
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="aspect-square overflow-hidden rounded-lg">
            {product.images && product.images.length > 0 ? (
              <img
                src={`http://localhost:4000${product.images[0].url}`}
                alt={product.name}
                className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400 text-lg">No image available</span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDE - DETAILS */}
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow duration-300">
          <div className="space-y-6">
            {/* Product Name */}
            <h1 className="text-4xl font-bold text-gray-800">{product.name}</h1>

            {/* Price and Stock */}
            <div className="flex items-center gap-4">
              <p className="text-3xl font-bold text-blue-600">₹{product.price}</p>
              {product.stock > 0 ? (
                <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                  ✓ In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="px-4 py-2 bg-red-100 text-red-700 rounded-full text-sm font-semibold">
                  Out of Stock
                </span>
              )}
            </div>

            <hr className="border-gray-200" />

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Description</h3>
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
            </div>

            {product.stock > 0 && (
              <>
                {/* QUANTITY SELECTOR */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-3">Quantity</h3>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={decreaseQuantity}
                      className="w-10 h-10 rounded-full border-2 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white transition-all duration-200 flex items-center justify-center font-bold"
                    >
                      <FaMinus />
                    </button>
                    <span className="text-2xl font-bold text-gray-800 w-12 text-center">{quantity}</span>
                    <button
                      onClick={increaseQuantity}
                      className="w-10 h-10 rounded-full border-2 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white transition-all duration-200 flex items-center justify-center font-bold"
                    >
                      <FaPlus />
                    </button>
                  </div>
                </div>

                {/* ADD TO CART BUTTON */}
                <button 
                  onClick={handleAddToCart}
                  className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold text-lg flex items-center justify-center gap-3 hover:bg-blue-700 hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                  <FaShoppingCart size={22} />
                  Add to Cart
                </button>
              </>
            )}

            {/* ADMIN BUTTONS */}
            {user?.role === "admin" && (
              <div className="flex gap-4 pt-4 border-t border-gray-200">
                <button
                  onClick={handleEdit}
                  className="flex-1 bg-yellow-500 text-white py-3 rounded-lg font-semibold hover:bg-yellow-600 hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                  Edit Product
                </button>

                <button
                  onClick={handleDelete}
                  className="flex-1 bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                >
                  Delete Product
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;