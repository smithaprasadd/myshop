import { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

const EditProduct = () => {
  const { id } = useParams();

  const [product, setProduct] = useState({
    name: "",
    price: "",
    description: "",
    stock: "",
    category: "",
  });

  useEffect(() => {
    fetchProduct();
  }, []);

  const fetchProduct = async () => {
    const storedData = JSON.parse(localStorage.getItem("userInfo"));

    try {
      const { data } = await axios.get(
        `http://localhost:4000/api/v1/product/${id}`
      );

      setProduct(data.product);

    } catch (error) {
      console.log(error.response?.data);
    }
  };

  const changeHandler = (e) => {
    setProduct({ ...product, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const storedData = JSON.parse(localStorage.getItem("userInfo"));

    try {
      await axios.put(
        `http://localhost:4000/api/v1/admin/product/${id}`,
        product,
        {
          headers: {
            Authorization: `Bearer ${storedData.token}`,
          },
        }
      );

      alert("Product Updated ✨");

    } catch (error) {
      console.log(error.response?.data);
    }
  };

  return (
    <div className="authPage">
      <div className="authBox">
        <h2>Edit Product ✏</h2>

        <form onSubmit={submitHandler}>
          <input name="name" value={product.name} onChange={changeHandler} />
          <input name="price" value={product.price} onChange={changeHandler} />
          <input name="category" value={product.category} onChange={changeHandler} />
          <input name="stock" value={product.stock} onChange={changeHandler} />
          <textarea name="description" value={product.description} onChange={changeHandler} />

          <button type="submit">Update Product</button>
        </form>
      </div>
    </div>
  );
};

export default EditProduct;