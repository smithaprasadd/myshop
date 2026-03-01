import React from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./ProductCard.css";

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
    <div className="productCard">
     <img
  src={
    product.images?.[0]?.url
      ? `http://localhost:4000${product.images[0].url}`
      : "/placeholder.png"
  }
  alt={product.name}
/>
      <div className="productCardBody">
        <h3>{product.name}</h3>
        <p className="price">₹{product.price}</p>

        <div className="productButtons">
          <Link to={`/product/${product._id}`}>
            <button className="viewBtn">View Details</button>
          </Link>

          {/* ✅ NEW BUTTON */}
          <button className="cartBtn" onClick={addToCartHandler}>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;