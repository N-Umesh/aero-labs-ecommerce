import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, RefreshCw, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const STEPS = ['Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

const AdminDashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [staffForm, setStaffForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'delivery'
  });
  const [staffMsg, setStaffMsg] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) setOrders(await res.json());
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    if (user?.role === 'admin') loadOrders();
  }, [user]);

  const updateStatus = async (orderId, status) => {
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

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setStaffMsg('');
    const token = localStorage.getItem('aerolabs_token');
    try {
      const res = await fetch('/api/auth/create-staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(staffForm)
      });
      const data = await res.json();
      setStaffMsg(data.message || (res.ok ? 'Staff account created.' : 'Failed.'));
      if (res.ok) {
        setStaffForm({ fullName: '', email: '', password: '', role: 'delivery' });
      }
    } catch {
      setStaffMsg('Server unreachable.');
    }
  };

  if (user?.role !== 'admin') {
    return (
      <main className="container" style={{ padding: '4rem 1.5rem' }}>
        <h1>Admin Access Required</h1>
        <p style={{ color: 'var(--text-muted)', margin: '0.75rem 0 1.5rem' }}>
          Please sign in with an Admin account to view this panel.
        </p>
        <Link to="/auth" className="btn btn-primary">Go to Login</Link>
      </main>
    );
  }

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <main className="container" style={{ padding: '2.5rem 1.5rem 4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Shield size={28} className="chameleon-text" />
          <h1>Admin Command Center</h1>
        </div>
        <button className="btn btn-ghost" onClick={loadOrders}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="order-card" style={{ marginBottom: 0 }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>TOTAL ORDERS</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{orders.length}</div>
        </div>
        <div className="order-card" style={{ marginBottom: 0 }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>TOTAL REVENUE</div>
          <div className="chameleon-text" style={{ fontSize: '1.8rem', fontWeight: 700 }}>${totalRevenue}</div>
        </div>
      </div>

      {/* Create Staff Form */}
      <form className="order-card form-grid" onSubmit={handleCreateStaff} style={{ maxWidth: '100%', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <UserPlus size={18} className="chameleon-text" /> Register Delivery Partner / Admin
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
          <input
            className="input"
            placeholder="Full Name"
            required
            value={staffForm.fullName}
            onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })}
          />
          <input
            className="input"
            type="email"
            placeholder="Email"
            required
            value={staffForm.email}
            onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
          />
          <input
            className="input"
            type="password"
            placeholder="Password (min 6)"
            required
            value={staffForm.password}
            onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
          />
          <select
            className="input"
            value={staffForm.role}
            onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
          >
            <option value="delivery">Delivery Partner</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        {staffMsg && <div className="chameleon-text" style={{ fontSize: '0.88rem' }}>{staffMsg}</div>}
        <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
          Create Account
        </button>
      </form>

      {/* Orders List */}
      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading orders...</p>
      ) : (
        orders.map((order) => (
          <div key={order._id} className="order-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
              <div>
                <span className="hero-badge" style={{ marginBottom: '0.35rem' }}>
                  {order.trackingCode || order._id}
                </span>
                <h3>{order.customer?.fullName} &mdash; ${order.totalAmount}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  {order.customer?.email} &bull; {order.customer?.address}, {order.customer?.city}
                </p>
              </div>

              <select
                className="input"
                style={{ width: 'auto', minWidth: '180px' }}
                value={order.status}
                onChange={(e) => updateStatus(order._id, e.target.value)}
              >
                {STEPS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        ))
      )}
    </main>
  );
};

export default AdminDashboard;
