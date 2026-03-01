import "./Home.css";
import ProductCard from "./ProductCard";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

const Home = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get("/api/v1/products");
        setProducts(data.products);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="home">
      {/* ✅ Hero Section */}
      <div className="hero">
        <h1>Welcome to MyShop</h1>
        <p>Discover amazing products at great prices</p>

        <Link to="/products">
          <button>Browse Products</button>
        </Link>
      </div>

      {/* ✅ Featured Products */}
      <h2 className="sectionTitle">Featured Products</h2>

      <div className="productGrid">
        {products.length > 0 ? (
          products.slice(0, 8).map((product) => (
            <ProductCard key={product._id} product={product} />
          ))
        ) : (
          <p className="loadingText">Loading products...</p>
        )}
      </div>
    </div>
  );
};

export default Home;