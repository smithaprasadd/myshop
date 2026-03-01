import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AdminCreateProduct = () => {
  const navigate = useNavigate();

  const [product, setProduct] = useState({
    name: "",
    price: "",
    description: "",
    category: "",
    stock: "",
  });

  const changeHandler = (e) => {
    setProduct({ ...product, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    const userInfo = JSON.parse(localStorage.getItem("userInfo"));

    await axios.post(
      "http://localhost:4000/api/v1/admin/product/new",
      product,
      {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      }
    );

    alert("Product Created");
    navigate("/admin/products");
  };

  return (
    <form onSubmit={submitHandler}>
      <h2>Create Product</h2>

      <input name="name" placeholder="Name" onChange={changeHandler} />
      <input name="price" placeholder="Price" onChange={changeHandler} />
      <input name="description" placeholder="Description" onChange={changeHandler} />
      <input name="category" placeholder="Category" onChange={changeHandler} />
      <input name="stock" placeholder="Stock" onChange={changeHandler} />

      <button type="submit">Create</button>
    </form>
  );
};

export default AdminCreateProduct;