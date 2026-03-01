import "./Auth.css";
import { Link } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loginHandler = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:4000/api/v1/login",
        { email, password }
      );

      // ✅ Save full response (token + user)
      localStorage.setItem("userInfo", JSON.stringify(res.data));

      // ✅ Redirect to Home
      window.location.href = "/";

    } catch (err) {
      console.log("LOGIN ERROR:", err.response?.data);

      setError(
        err.response?.data?.message ||
        "Invalid Email or Password"
      );
    }

    setLoading(false);
  };

  return (
    <div className="authPage">
      <div className="authBox">
        <h2>Login</h2>

        {error && <div className="authError">{error}</div>}

        <form onSubmit={loginHandler}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p>
          New user? <Link to="/register">Register</Link>
        </p>
        <p>
  <Link to="/password/forgot">Forgot Password?</Link>
</p>
      </div>
    </div>
  );
};

export default Login;