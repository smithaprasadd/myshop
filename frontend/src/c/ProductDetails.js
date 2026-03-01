import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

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
  // UI STATES
  // =============================
  if (loading) return <h2>Loading...</h2>;
  if (!product) return <h2>Product not found</h2>;

  return (
    <div style={{ padding: "20px" }}>
      {/* IMAGE */}
      {product.images && product.images.length > 0 && (
        <img
          src={product.images[0].url}
          alt={product.name}
          style={{
            width: "300px",
            marginBottom: "20px",
          }}
        />
      )}

      <h2>{product.name}</h2>
      <h3>₹{product.price}</h3>
      <p>{product.description}</p>

      <p>
        Status:{" "}
        <strong>
          {product.stock > 0 ? "In Stock" : "Out of Stock"}
        </strong>
      </p>

      {/* ADMIN BUTTONS */}
      {user?.role === "admin" && (
        <div style={{ marginTop: "20px" }}>
          <button
            onClick={handleEdit}
            style={{
              marginRight: "10px",
              padding: "8px 15px",
              cursor: "pointer",
            }}
          >
            Edit
          </button>

          <button
            onClick={handleDelete}
            style={{
              backgroundColor: "red",
              color: "white",
              padding: "8px 15px",
              cursor: "pointer",
            }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;