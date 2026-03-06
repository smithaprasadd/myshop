import React from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const ProductCard = ({ product }) => {

  const addToCartHandler = async () => {
    const storedData = JSON.parse(localStorage.getItem("userInfo"));

    // ✅ If not logged in → redirect
    if (!storedData) {
      window.location.href = "/login";
      return;
    }

    try {
      await axios.post(
        "http://localhost:4000/api/v1/cart/add",
        {
          productId: product._id,
          quantity: 1,
        },
        {
          headers: {
            Authorization: `Bearer ${storedData.token}`,
          },
        }
      );

      alert("Added to Cart 🛒");

    } catch (error) {
      console.log("Cart Error:", error.response?.data);
      alert(error.response?.data?.message || "Error adding to cart");
    }
  };

  return (
    <div className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
      <figure className="px-4 pt-4">
        <img
          src={
            product.images?.[0]?.url
              ? `http://localhost:4000${product.images[0].url}`
              : "/placeholder.png"
          }
          alt={product.name}
          className="rounded-xl h-48 w-full object-cover"
        />
      </figure>
      <div className="card-body">
        <h3 className="card-title text-lg">{product.name}</h3>
        <p className="text-2xl font-bold text-primary">₹{product.price}</p>

        <div className="card-actions justify-between mt-4">
          <Link to={`/product/${product._id}`} className="flex-1">
            <button className="btn btn-outline btn-primary btn-sm w-full hover:scale-105 transition-transform">
              View Details
            </button>
          </Link>

          <button 
            className="btn btn-primary btn-sm flex-1 hover:scale-105 transition-transform" 
            onClick={addToCartHandler}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;