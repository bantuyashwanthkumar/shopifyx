import React, { useState } from "react";
import axios from "axios";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    const data = isLogin
      ? { username, password }
      : { username, email, password, role };

    const url = isLogin
      ? "http://localhost:8888/login"
      : "http://localhost:8888/register";

    axios
      .post(url, data, { withCredentials: true })
      .then((res) => {
        if (res.data.status === "success") {
          alert("Success! Redirecting...");
          window.location.href = "/";
        } else {
          alert(res.data.message);
        }
      })
      .catch((err) => {
        alert("Error: " + (err.response?.data?.message || "Unknown error"));
      })
      .finally(() => setLoading(false));
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center"
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #6a11cb, #2575fc)",
        padding: "20px",
      }}
    >
      <div
        className="card shadow-lg p-4"
        style={{
          width: "420px",
          borderRadius: "18px",
          background: "white",
          animation: "fadeIn 0.6s ease",
        }}
      >
        <h2
          className="text-center mb-4"
          style={{ fontWeight: "700", color: "#333" }}
        >
          {isLogin ? "Welcome Back 👋" : "Create an Account 📝"}
        </h2>

        <div className="text-center mb-3">
          <button
            className="btn btn-outline-primary px-4 py-2"
            onClick={() => setIsLogin(!isLogin)}
            style={{ borderRadius: "20px", fontWeight: "500" }}
          >
            {isLogin ? "Need an account? Register" : "Have an account? Login"}
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div className="mb-3">
            <label className="form-label fw-semibold">Username</label>
            <input
              type="text"
              className="form-control shadow-sm"
              style={{ borderRadius: "10px" }}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          {/* Email only for Register */}
          {!isLogin && (
            <div className="mb-3">
              <label className="form-label fw-semibold">Email</label>
              <input
                type="email"
                className="form-control shadow-sm"
                style={{ borderRadius: "10px" }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          {/* Role only for Register */}
          {!isLogin && (
            <div className="mb-3">
              <label className="form-label fw-semibold">Account Type</label>
              <select
                className="form-control shadow-sm"
                style={{ borderRadius: "10px" }}
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="user">Regular User</option>
                <option value="admin">Administrator</option>
              </select>
              <small className="text-muted">
                Admins have full product & order control.
              </small>
            </div>
          )}

          {/* Password */}
          <div className="mb-3">
            <label className="form-label fw-semibold">Password</label>
            <input
              type="password"
              className="form-control shadow-sm"
              style={{ borderRadius: "10px" }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="btn w-100 text-white"
            style={{
              background: "#2575fc",
              borderRadius: "12px",
              padding: "10px",
              fontWeight: "600",
              fontSize: "16px",
            }}
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
              ? "Login"
              : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
