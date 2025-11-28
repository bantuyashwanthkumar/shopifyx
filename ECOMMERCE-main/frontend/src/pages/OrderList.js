import React, { useEffect, useState } from "react";
import axios from "axios";

const OrderList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:8888/orders", { withCredentials: true })
      .then((res) => {
        setOrders(res.data.orders);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
        if (err.response?.status === 401) {
          alert("Please login to view your orders.");
        }
      });
  }, []);

  const openOrderDetails = (orderId) => {
    axios
      .get(`http://localhost:8888/orders/${orderId}`, { withCredentials: true })
      .then((res) => {
        setSelectedOrder(res.data.order);
        setOrderItems(res.data.items);
      })
      .catch((err) => console.error(err));
  };

  if (loading) return <div className="text-center py-5">Loading orders...</div>;

  return (
    <div style={{ backgroundColor: "#f3f6f9", minHeight: "100vh", padding: "20px" }}>
      <div className="container">
        <h2 className="mb-4 fw-bold text-primary">My Orders</h2>

        {orders.length === 0 ? (
          <div className="alert alert-info text-center">You have no orders.</div>
        ) : (
          <div className="row">
            {orders.map((order) => (
              <div className="col-md-6 mb-4" key={order.id}>
                <div
                  className="p-3 shadow-sm rounded bg-white order-card"
                  style={{ cursor: "pointer", transition: "0.3s" }}
                  onClick={() => openOrderDetails(order.id)}
                >
                  <div className="d-flex justify-content-between">
                    <div>
                      <h5 className="fw-bold">Order #{order.id}</h5>
                      <small className="text-muted">{order.created_at}</small>
                      <p className="mt-2 mb-0">
                        <strong>Items:</strong> {order.products}
                      </p>
                    </div>

                    <div className="text-end">
                      <span className="badge bg-success mb-2 fs-6">
                        ₹{order.total_amount.toFixed(2)}
                      </span>
                      <br />
                      <span className="badge bg-primary">{order.status}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Order Details Modal */}
        {selectedOrder && (
          <div
            className="modal show d-block"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          >
            <div className="modal-dialog modal-lg">
              <div className="modal-content">
                <div className="modal-header bg-primary text-white">
                  <h5 className="modal-title">Order #{selectedOrder.id} Details</h5>
                  <button
                    className="btn-close btn-close-white"
                    onClick={() => setSelectedOrder(null)}
                  ></button>
                </div>

                <div className="modal-body">
                  <p>
                    <strong>Status:</strong> {selectedOrder.status}
                  </p>
                  <p>
                    <strong>Total Amount:</strong> ₹
                    {selectedOrder.total_amount.toFixed(2)}
                  </p>

                  <hr />
                  <h5 className="mb-3">Order Items</h5>

                  {orderItems.map((item) => (
                    <div key={item.product_id} className="d-flex mb-3 p-2 border rounded bg-light">
                      <img
                        src={`http://localhost:8888/${item.image_url}`}
                        width="80"
                        height="80"
                        className="rounded me-3 shadow-sm"
                        alt="product"
                        style={{ objectFit: "cover" }}
                      />
                      <div>
                        <h6 className="fw-bold">{item.name}</h6>
                        <small>Quantity: {item.quantity}</small>
                        <br />
                        <strong className="text-success">₹{item.price.toFixed(2)}</strong>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setSelectedOrder(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .order-card:hover {
          transform: scale(1.02);
          box-shadow: 0px 4px 12px rgba(0,0,0,0.15);
        }
      `}</style>
    </div>
  );
};

export default OrderList;
