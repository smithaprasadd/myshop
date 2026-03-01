import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const userInfo = JSON.parse(localStorage.getItem("userInfo"));

    const { data } = await axios.get(
      "http://localhost:4000/api/v1/admin/products",
      {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      }
    );

    setProducts(data.products);
  };

  const deleteHandler = async (id) => {
    const userInfo = JSON.parse(localStorage.getItem("userInfo"));

    await axios.delete(
      `http://localhost:4000/api/v1/admin/product/${id}`,
      {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      }
    );

    alert("Product Deleted");
    fetchProducts();
  };

  return (
    <div>
      <h2>Admin Products</h2>

      <Link to="/admin/product/new">
        <button>Add Product</button>
      </Link>

      {products.map((p) => (
        <div key={p._id}>
          <span>{p.name}</span>
          <span> ₹{p.price}</span>

          <Link to={`/admin/product/${p._id}`}>
            <button>Edit</button>
          </Link>

          <button onClick={() => deleteHandler(p._id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};

export default AdminProducts;