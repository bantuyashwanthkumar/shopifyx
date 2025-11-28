import React from "react";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div>

      {/* HERO SECTION */}
      <div
        className="hero-section text-white d-flex align-items-center justify-content-center text-center"
        style={{
          height: "70vh",
          backgroundImage:
            "url('https://images.pexels.com/photos/3965545/pexels-photo-3965545.jpeg?auto=compress&cs=tinysrgb&w=1200')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          padding: "0 20px",
        }}
      >
        <div>
          <h1 className="display-3 fw-bold">Discover Your Next Favorite Item</h1>
          <p className="lead mt-3">
            Explore our curated premium collection, hand-picked just for you.
          </p>
          <Link to="/products" className="btn btn-info btn-lg fw-semibold px-4 mt-3">
            Shop All Products
          </Link>
        </div>
      </div>

      {/* FEATURED CATEGORIES */}
      <div className="container my-5">
        <h2 className="text-center fw-bold mb-4">Featured Categories</h2>
        <div className="row">

          {/* Electronics */}
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm category-card">
              <img
                src="https://images.pexels.com/photos/1334597/pexels-photo-1334597.jpeg?auto=compress&cs=tinysrgb&w=600"
                className="card-img-top"
                alt="Electronics"
              />
              <div className="card-body text-center">
                <h5 className="card-title fw-semibold">Electronics</h5>
                <Link to="/category/electronics" className="btn btn-outline-dark btn-sm">
                  View Collection
                </Link>
              </div>
            </div>
          </div>

          {/* Apparel */}
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm category-card">
              <img
                src="https://images.pexels.com/photos/2983464/pexels-photo-2983464.jpeg?auto=compress&cs=tinysrgb&w=600"
                className="card-img-top"
                alt="Apparel"
              />
              <div className="card-body text-center">
                <h5 className="card-title fw-semibold">Apparel</h5>
                <Link to="/category/apparel" className="btn btn-outline-dark btn-sm">
                  View Collection
                </Link>
              </div>
            </div>
          </div>

          {/* Home Goods */}
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm category-card">
              <img
                src="https://images.pexels.com/photos/271743/pexels-photo-271743.jpeg?auto=compress&cs=tinysrgb&w=600"
                className="card-img-top"
                alt="Home Goods"
              />
              <div className="card-body text-center">
                <h5 className="card-title fw-semibold">Home Goods</h5>
                <Link to="/category/home-goods" className="btn btn-outline-dark btn-sm">
                  View Collection
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* NEW ARRIVALS */}
      <div
        className="text-white text-center py-5"
        style={{
          background: "linear-gradient(135deg, #111, #333)",
        }}
      >
        <div className="container">
          <h2 className="display-5 fw-bold">🔥 New Arrivals Just Dropped!</h2>
          <p className="lead">
            Be the first to explore our latest additions and trending products.
          </p>
          <Link to="/new-arrivals" className="btn btn-light btn-lg fw-semibold mt-3 px-4">
            Shop New Arrivals
          </Link>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="text-white pt-5 pb-3" style={{ background: "#111" }}>
        <div className="container">
          <div className="row">

            {/* About Section */}
            <div className="col-md-4 mb-3">
              <h5 className="fw-bold">E-Shop Pro</h5>
              <p>Your trusted online store for premium quality products.</p>
            </div>

            {/* Quick Links */}
            <div className="col-md-4 mb-3">
              <h5 className="fw-bold">Quick Links</h5>
              <ul className="list-unstyled">
                <li><Link to="/" className="footer-link">Home</Link></li>
                <li><Link to="/products" className="footer-link">Products</Link></li>
                <li><Link to="/cart" className="footer-link">Cart</Link></li>
                <li><Link to="/orderlist" className="footer-link">Orders</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div className="col-md-4 mb-3">
              <h5 className="fw-bold">Contact Us</h5>
              <p>Email: support@eshoppro.com</p>
              <p>Phone: +91 98765 43210</p>
            </div>

          </div>

          <div className="text-center mt-3">
            <p className="mb-0">© {new Date().getFullYear()} E-Shop Pro. All Rights Reserved.</p>
          </div>
        </div>
      </footer>

      {/* EXTRA CSS */}
      <style>
        {`
          .category-card {
            transition: transform 0.3s, box-shadow 0.3s;
            border-radius: 12px;
          }
          .category-card:hover {
            transform: translateY(-8px);
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
          }
          .footer-link {
            color: #bbb;
            text-decoration: none;
          }
          .footer-link:hover {
            color: white;
          }
        `}
      </style>

    </div>
  );
};

export default Home;
