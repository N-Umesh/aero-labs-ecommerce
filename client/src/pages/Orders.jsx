import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Search, Package, Truck, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const STEPS = ['Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOrders = async (searchTerm = '') => {
    setLoading(true);
    try {
      const effectiveQuery = searchTerm || (user ? user.email : '');
      const url = effectiveQuery
        ? `/api/orders?q=${encodeURIComponent(effectiveQuery)}`
        : '/api/orders';
      const res = await fetch(url);
      if (!res.ok) throw new Error('API unavailable');
      setOrders(await res.json());
    } catch {
      setOrders(JSON.parse(localStorage.getItem('aerolabs_orders') || '[]'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [user]);

  const advanceStatus = async (order) => {
    const idx = STEPS.indexOf(order.status);
    if (idx === -1 || idx >= STEPS.length - 1) return;
    const nextStatus = STEPS[idx + 1];

    try {
      const res = await fetch(`/api/orders/${order._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        const updated = await res.json();
        setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
      }
    } catch {}
  };

  return (
    <main className="container" style={{ padding: '2.5rem 1.5rem 4rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
        <Package size={28} color="#00F0FF" />
        <h1>{user ? `${user.fullName}'s Orders` : 'Order Status & Tracking'}</h1>
      </div>

      <div className="filter-bar">
        <input
          className="input"
          style={{ maxWidth: '340px' }}
          placeholder="Track by Code (AERO-...) or Email"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn btn-primary" onClick={() => loadOrders(query)}>
          <Search size={16} /> Track
        </button>
        <button className="btn btn-ghost" onClick={() => { setQuery(''); loadOrders(''); }}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No orders found yet.</p>
      ) : (
        orders.map((order, index) => {
          const currentStepIdx = Math.max(0, STEPS.indexOf(order.status));
          return (
            <motion.div
              key={order._id}
              className="order-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <span className="hero-badge" style={{ marginBottom: '0.4rem' }}>
                    {order.trackingCode || order._id}
                  </span>
                  <h3>{order.customer?.fullName} &mdash; ${order.totalAmount}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    {order.customer?.email} &bull; {order.customer?.city}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                    {order.status === 'Delivered' ? <CheckCircle size={17} /> : <Truck size={17} />}
                    {order.status}
                  </span>
                  {currentStepIdx < STEPS.length - 1 && (
                    <button className="btn btn-ghost" onClick={() => advanceStatus(order)}>
                      Advance Status
                    </button>
                  )}
                </div>
              </div>

              <div className="stepper">
                {STEPS.map((step, i) => (
                  <div key={step} className={`step ${i <= currentStepIdx ? 'completed' : ''}`}>
                    {step}
                  </div>
                ))}
              </div>

              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                <strong>Items:</strong> {order.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
              </div>
            </motion.div>
          );
        })
      )}
    </main>
  );
};

export default Orders;
