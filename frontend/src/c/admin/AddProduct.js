import { useState } from "react";
import axios from "axios";

const AddProduct = () => {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState(null);

  const userInfo = JSON.parse(localStorage.getItem("userInfo"));
  const token = userInfo?.token;

  const submitHandler = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", name);
    formData.append("price", price);
    formData.append("description", description);
    formData.append("stock", stock);
    formData.append("category", category);
    formData.append("image", image);

    try {
      await axios.post(
        "http://localhost:4000/api/v1/admin/product/new",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      alert("Product Added Successfully");
    } catch (error) {
      alert(error.response?.data?.message || "Error");
    }
  };

  return (
    <form onSubmit={submitHandler}>
      <h2>Add Product</h2>

      <input placeholder="Name" onChange={(e) => setName(e.target.value)} required />
      <input placeholder="Price" onChange={(e) => setPrice(e.target.value)} required />
      <input placeholder="Stock" onChange={(e) => setStock(e.target.value)} required />
      <input placeholder="Category" onChange={(e) => setCategory(e.target.value)} required />
      <textarea placeholder="Description" onChange={(e) => setDescription(e.target.value)} required />

      <input
        type="file"
        onChange={(e) => setImage(e.target.files[0])}
        required
      />

      <button type="submit">Add Product</button>
    </form>
  );
};

export default AddProduct;