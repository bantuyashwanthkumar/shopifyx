import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    axios.get('http://localhost:8888/cart', { withCredentials: true })
      .then(res => {
        setCart(res.data.cart);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const removeFromCart = (product_id) => {
    axios.delete(`http://localhost:8888/cart/${product_id}`, { withCredentials: true })
      .then(() => {
        setCart(cart.filter(item => item.product_id !== parseInt(product_id)));
      })
      .catch(err => {
        if (err.response && err.response.status === 401) {
          alert('Please login to manage your cart.');
        } else {
          alert('Error removing item. Please try again.');
        }
      });
  };

  const placeOrder = () => {
    if (!phone || !address) {
      alert("Please fill phone and address.");
      return;
    }

    axios.post(
      "http://localhost:8888/order",
      { phone, address },
      { withCredentials: true }
    )
    .then((res) => {
      if (res.data.status === "success") {
        alert("Order placed successfully! Order ID: " + res.data.order_id);
        setShowOrderModal(false);
        setCart([]);
        setPhone("");
        setAddress("");
      } else {
        alert("Error placing order: " + res.data.message);
      }
    })
    .catch((err) => {
      if (err.response?.status === 401) {
        alert("Please login to place an order.");
      } else {
        alert("Server error creating order. Try again.");
      }
    });
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (loading) return <div className="text-center mt-5">Loading cart...</div>;

  return (
    <div style={{ background: "#f5f7fa", minHeight: "100vh", padding: "20px" }}>
      <div className="container">
        <h2 className="mb-4 text-center fw-bold">🛒 Shopping Cart</h2>

        {cart.length === 0 ? (
          <div className="alert alert-info text-center">
            Your cart is empty. <a href="/products">Start shopping</a>
          </div>
        ) : (
          <>
            {cart.map(item => (
              <div 
                key={item.id} 
                className="row bg-white shadow-sm rounded p-3 mb-3 align-items-center"
              >
                {/* IMAGE */}
                <div className="col-md-2 text-center">
                  <img
                    src={`http://localhost:8888/${item.image_url}`}
                    alt={item.name}
                    className="img-fluid rounded"
                    style={{ height: "90px", objectFit: "cover" }}
                    onError={(e) => e.target.src = "https://via.placeholder.com/150?text=No+Image"}
                  />
                </div>

                {/* NAME + DESCRIPTION */}
                <div className="col-md-5">
                  <h5 className="fw-bold">{item.name}</h5>
                  <p className="text-muted small">{item.description}</p>
                </div>

                {/* QUANTITY */}
                <div className="col-md-2 text-center">
                  <strong>Qty: {item.quantity}</strong>
                </div>

                {/* PRICE */}
                <div className="col-md-2 text-center">
                  <strong className="text-success">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </strong>
                </div>

                {/* REMOVE BUTTON */}
                <div className="col-md-1 text-end">
                  <button 
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => removeFromCart(item.product_id)}
                  >
                    ✖
                  </button>
                </div>
              </div>
            ))}

            <hr />

            {/* TOTAL + ORDER BUTTON */}
            <div className="text-end">
              <h4>Total: 
                <span className="text-success"> ₹{total.toFixed(2)}</span>
              </h4>
              <button 
                className="btn btn-success btn-lg mt-2"
                onClick={() => setShowOrderModal(true)}
              >
                Place Order
              </button>
            </div>
          </>
        )}

        {/* ORDER MODAL */}
        {showOrderModal && (
          <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Confirm Order</h5>
                  <button type="button" className="btn-close" onClick={() => setShowOrderModal(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Phone Number</label>
                    <input 
                      type="tel"
                      className="form-control"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="Enter your phone"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Delivery Address</label>
                    <textarea 
                      className="form-control"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      rows="3"
                      placeholder="Enter delivery address"
                    />
                  </div>
                  <p className="text-end">
                    <strong>Total: ₹{total.toFixed(2)}</strong>
                  </p>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowOrderModal(false)}>Cancel</button>
                  <button type="button" className="btn btn-success" onClick={placeOrder}>Confirm Order</button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Cart;
