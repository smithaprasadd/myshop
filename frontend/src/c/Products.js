import React, { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "./ProductCard";

const Products = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await axios.get("/api/v1/products");
      setProducts(data.products);
    };

    fetchProducts();
  }, []);

  return (
    <div className="productsPage">
      <h2>Products</h2>

      <div className="productsGrid">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Products;