import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import ProductCard from "./ProductCard";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get("keyword") || "";

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const url = keyword 
          ? `/api/v1/products?keyword=${encodeURIComponent(keyword)}`
          : "/api/v1/products";
        
        const { data } = await axios.get(url);
        setProducts(data.products);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [keyword]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {keyword && (
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-gray-700">
            Search results for: <span className="text-blue-600">"{keyword}"</span>
          </h2>
          <p className="text-gray-500 mt-1">{products.length} product(s) found</p>
        </div>
      )}

      {!keyword && (
        <h2 className="text-4xl font-bold text-center mb-8">Our Products</h2>
      )}

      {products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-xl text-gray-600 mb-4">
            {keyword 
              ? `No products found for "${keyword}"`
              : "No products available"
            }
          </p>
          {keyword && (
            <a href="/products" className="text-blue-600 hover:underline">
              View all products
            </a>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;