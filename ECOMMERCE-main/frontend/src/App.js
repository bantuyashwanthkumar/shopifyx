import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Auth from "./pages/Auth";
import OrderList from "./pages/OrderList";

function App() {
  const handleLogout = () => {
    document.cookie = "user_id=; expires=Thu, 01 Jan 1970; path=/;";
    document.cookie = "role=; expires=Thu, 01 Jan 1970; path=/;";
    axios.post("http://localhost:8888/logout", {}, { withCredentials: true }).catch(console.error);
    window.location.href = "/auth";
  };

  const role = document.cookie.split("; ").find(r => r.startsWith("role="))?.split("=")[1] || "guest";

  return (
    <Router>
      {/* HEADER */}
      <nav
        className="navbar navbar-expand-lg shadow-sm"
        style={{
          background: "linear-gradient(135deg, #212529, #343a40)",
          padding: "10px 0",
        }}
      >
        <div className="container">

          {/* LOGO + TITLE */}
          <Link className="navbar-brand d-flex align-items-center gap-2 text-light fw-bold fs-3" to="/">
            
            {/* Logo (SVG Shopping Bag) */}
            <svg
              width="38"
              height="38"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#00d4ff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>

            {/* Brand Name */}
            <span style={{ color: "#00d4ff" }}>ShopifyX</span>
          </Link>

          {/* NAV TOGGLER */}
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-center">

              {/* Home */}
              <li className="nav-item">
                <Link className="nav-link text-light fw-semibold hover-nav" to="/">
                  Home
                </Link>
              </li>

              {/* Products */}
              <li className="nav-item">
                <Link className="nav-link text-light fw-semibold hover-nav" to="/products">
                  Products
                </Link>
              </li>

              {/* Cart */}
              <li className="nav-item">
                <Link className="nav-link text-light fw-semibold hover-nav" to="/cart">
                  Cart
                </Link>
              </li>

              {/* Orders */}
              <li className="nav-item">
                <Link className="nav-link text-light fw-semibold hover-nav" to="/orderlist">
                  Order List
                </Link>
              </li>

              {/* Role & Auth */}
              {role !== "guest" ? (
                <>
                  <li className="nav-item mx-2">
                    <span
                      className="badge rounded-pill px-3 py-2"
                      style={{
                        backgroundColor: "#00d4ff",
                        color: "#000",
                        fontWeight: "600",
                      }}
                    >
                      {role.toUpperCase()}
                    </span>
                  </li>

                  <li className="nav-item">
                    <button
                      className="btn btn-sm text-light fw-semibold ms-2"
                      style={{
                        backgroundColor: "#ff3b3b",
                        borderRadius: "20px",
                        padding: "6px 15px",
                        border: "none",
                      }}
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <li className="nav-item">
                  <Link
                    className="btn btn-info text-dark fw-semibold ms-3"
                    style={{ borderRadius: "20px", padding: "6px 18px" }}
                    to="/auth"
                  >
                    Login / Register
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>
      </nav>

      {/* CONTENT */}
      <div className="container mt-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/orderlist" element={<OrderList />} />
        </Routes>
      </div>

      {/* Extra CSS for hover effects */}
      <style>
        {`
          .hover-nav:hover {
            color: #00d4ff !important;
          }
          .navbar-brand:hover {
            opacity: 0.9;
          }
        `}
      </style>
    </Router>
  );
}

export default App;
