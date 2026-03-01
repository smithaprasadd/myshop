import { useState } from "react";
import axios from "axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      const { data } = await axios.post(
        "http://localhost:4000/api/v1/password/forgot",
        { email }
      );

      setMessage(data.message);
      setError("");
    } catch (err) {
  console.log("FULL ERROR:", err.response);
  console.log("DATA:", err.response?.data);
  console.log("STATUS:", err.response?.status);

  setError(err.response?.data?.message || "Something went wrong");
}
  };

  return (
    <div>
      <h2>Forgot Password</h2>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={submitHandler}>
        <input
          type="email"
          placeholder="Enter your email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <button type="submit">Send Reset Link</button>
      </form>
    </div>
  );
};

export default ForgotPassword;