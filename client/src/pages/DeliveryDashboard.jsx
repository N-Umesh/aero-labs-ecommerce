import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, MapPin, CheckCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DeliveryDashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) setOrders(await res.json());
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    if (user?.role === 'delivery') loadOrders();
  }, [user]);

  const setStatus = async (orderId, status) => {
    const token = localStorage.getItem('aerolabs_token');
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const updated = await res.json();
        setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
      }
    } catch {}
  };

  if (user?.role !== 'delivery') {
    return (
      <main className="container" style={{ padding: '4rem 1.5rem' }}>
        <h1>Delivery Partner Access Required</h1>
        <p style={{ color: 'var(--text-muted)', margin: '0.75rem 0 1.5rem' }}>
          Please sign in with a Delivery Partner account to view assigned dispatches.
        </p>
        <Link to="/auth" className="btn btn-primary">Go to Login</Link>
      </main>
    );
  }

  return (
    <main className="container" style={{ padding: '2.5rem 1.5rem 4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Truck size={28} className="chameleon-text" />
          <h1>Delivery Partner Hub</h1>
        </div>
        <button className="btn btn-ghost" onClick={loadOrders}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading dispatches...</p>
      ) : orders.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No dispatches available.</p>
      ) : (
        orders.map((order) => (
          <div key={order._id} className="order-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
              <div>
                <span className="hero-badge" style={{ marginBottom: '0.35rem' }}>
                  {order.trackingCode || order._id} &bull; {order.status}
                </span>
                <h3>{order.customer?.fullName}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
                  <MapPin size={15} className="chameleon-text" />
                  {order.customer?.address}, {order.customer?.city} ({order.customer?.postalCode})
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                {order.status !== 'Out for Delivery' && order.status !== 'Delivered' && (
                  <button
                    className="btn btn-ghost"
                    onClick={() => setStatus(order._id, 'Out for Delivery')}
                  >
                    <Truck size={16} /> Out for Delivery
                  </button>
                )}
                {order.status !== 'Delivered' ? (
                  <button
                    className="btn btn-primary"
                    onClick={() => setStatus(order._id, 'Delivered')}
                  >
                    <CheckCircle size={16} /> Mark Delivered
                  </button>
                ) : (
                  <span className="chameleon-text" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                    <CheckCircle size={17} /> Completed
                  </span>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </main>
  );
};

export default DeliveryDashboard;
