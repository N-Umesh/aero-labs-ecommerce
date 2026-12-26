import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Plus, Trash2, CheckCircle, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Checkout = () => {
  const { items, totalAmount, clearCart } = useCart();
  const { user } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    address: '',
    city: '',
    postalCode: ''
  });
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  const storageKey = user ? `aerolabs_addr_${user.id}` : 'aerolabs_addr_guest';

  // Load saved addresses for the logged-in user
  useEffect(() => {
    const loadAddresses = async () => {
      if (user?.id) {
        try {
          const res = await fetch(`/api/auth/addresses/${user.id}`);
          if (res.ok) {
            const data = await res.json();
            setAddresses(data);
            if (data.length > 0) setSelectedId(data[0]._id);
            else setShowAddForm(true);
            return;
          }
        } catch {
          // fallback to localStorage
        }
      }
      const local = JSON.parse(localStorage.getItem(storageKey) || '[]');
      setAddresses(local);
      if (local.length > 0) setSelectedId(local[0]._id);
      else setShowAddForm(true);
    };

    loadAddresses();
  }, [user, storageKey]);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setError('');
    if (!newAddr.address.trim() || !newAddr.city.trim() || !newAddr.postalCode.trim()) {
      return setError('Please fill in street address, city, and postal code.');
    }

    if (user?.id) {
      try {
        const res = await fetch(`/api/auth/addresses/${user.id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newAddr)
        });
        if (res.ok) {
          const updated = await res.json();
          setAddresses(updated);
          setSelectedId(updated[updated.length - 1]._id);
          setNewAddr({ label: 'Home', address: '', city: '', postalCode: '' });
          setShowAddForm(false);
          return;
        }
      } catch {
        // fallback below
      }
    }

    const fallbackAddr = { ...newAddr, _id: `addr-${Date.now()}` };
    const updated = [...addresses, fallbackAddr];
    setAddresses(updated);
    setSelectedId(fallbackAddr._id);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    setNewAddr({ label: 'Home', address: '', city: '', postalCode: '' });
    setShowAddForm(false);
  };

  const handleDeleteAddress = async (id) => {
    if (user?.id && !String(id).startsWith('addr-')) {
      try {
        const res = await fetch(`/api/auth/addresses/${user.id}/${id}`, {
          method: 'DELETE'
        });
        if (res.ok) {
          const updated = await res.json();
          setAddresses(updated);
          if (selectedId === id) setSelectedId(updated[0]?._id || null);
          return;
        }
      } catch {}
    }

    const updated = addresses.filter((a) => a._id !== id);
    setAddresses(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    if (selectedId === id) setSelectedId(updated[0]?._id || null);
  };

  const handlePlaceOrder = async () => {
    setError('');
    if (!user) return setError('Please sign in first so we can auto-fill your account details.');
    const chosen = addresses.find((a) => a._id === selectedId);
    if (!chosen) return setError('Please select or add a shipping address.');

    const payload = {
      customer: {
        fullName: user.fullName,
        email: user.email,
        address: chosen.address,
        city: chosen.city,
        postalCode: chosen.postalCode
      },
      items: items.map((i) => ({
        productId: String(i._id),
        name: i.name,
        price: i.price,
        quantity: i.quantity
      })),
      totalAmount
    };

    let savedOrder = null;
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) savedOrder = await res.json();
    } catch {}

    if (!savedOrder) {
      savedOrder = {
        _id: `local-${Date.now()}`,
        trackingCode: `AERO-${Math.floor(100000 + Math.random() * 900000)}`,
        status: 'Processing',
        createdAt: new Date().toISOString(),
        ...payload
      };
      const existing = JSON.parse(localStorage.getItem('aerolabs_orders') || '[]');
      localStorage.setItem('aerolabs_orders', JSON.stringify([savedOrder, ...existing]));
    }

    clearCart();
    setCreatedOrder(savedOrder);
  };

  if (createdOrder) {
    return (
      <main className="container" style={{ padding: '4rem 1.5rem' }}>
        <span className="hero-badge">Order Confirmed</span>
        <h1>Thank you, {createdOrder.customer.fullName}.</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.75rem' }}>
          Tracking Code: <strong className="chameleon-text">{createdOrder.trackingCode}</strong>
        </p>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.4rem', marginBottom: '1.5rem' }}>
          Shipping to: {createdOrder.customer.address}, {createdOrder.customer.city} ({createdOrder.customer.postalCode})
        </p>
        <Link to="/orders" className="btn btn-primary">
          Track Your Order
        </Link>
      </main>
    );
  }

  return (
    <main className="container" style={{ padding: '2.5rem 1.5rem 4rem', maxWidth: '760px' }}>
      <h1 style={{ marginBottom: '1.5rem' }}>Checkout (${totalAmount})</h1>

      {/* Auto-Fetched Account Details */}
      <div className="order-card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <User size={20} className="chameleon-text" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Auto-Fetched Account
              </div>
              {user ? (
                <strong>{user.fullName} &mdash; {user.email}</strong>
              ) : (
                <span style={{ color: 'var(--text-muted)' }}>Not signed in</span>
              )}
            </div>
          </div>
          {!user && (
            <Link to="/auth" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
              Sign In to Auto-Fill
            </Link>
          )}
        </div>
      </div>

      {/* Saved Addresses Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MapPin size={19} className="chameleon-text" /> Select Shipping Address
        </h2>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setShowAddForm((prev) => !prev)}
          style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}
        >
          <Plus size={15} /> {showAddForm ? 'Cancel' : 'Add New Address'}
        </button>
      </div>

      {/* Address Cards */}
      <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1.5rem' }}>
        {addresses.map((addr) => {
          const isSelected = addr._id === selectedId;
          return (
            <motion.div
              key={addr._id}
              whileTap={{ scale: 0.99 }}
              onClick={() => setSelectedId(addr._id)}
              className={`order-card ${isSelected ? 'chameleon-border' : ''}`}
              style={{
                marginBottom: 0,
                cursor: 'pointer',
                borderWidth: isSelected ? '2px' : '1px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <span className="hero-badge" style={{ marginBottom: 0, padding: '0.15rem 0.6rem' }}>
                    {addr.label}
                  </span>
                  {isSelected && <CheckCircle size={16} className="chameleon-text" />}
                </div>
                <strong>{addr.address}</strong>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  {addr.city} &mdash; {addr.postalCode}
                </div>
              </div>

              <button
                type="button"
                aria-label="Delete address"
                className="btn btn-ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteAddress(addr._id);
                }}
                style={{ padding: '0.45rem' }}
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Add New Address Form */}
      {showAddForm && (
        <form className="order-card form-grid" onSubmit={handleSaveAddress} style={{ maxWidth: '100%' }}>
          <h3 style={{ fontSize: '1.05rem' }}>Save a New Address</h3>
          <input
            className="input"
            placeholder="Label (e.g., Home, Work, Hostel)"
            value={newAddr.label}
            onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
          />
          <input
            className="input"
            placeholder="Street Address"
            value={newAddr.address}
            onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <input
              className="input"
              placeholder="City"
              value={newAddr.city}
              onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
            />
            <input
              className="input"
              placeholder="Postal Code"
              value={newAddr.postalCode}
              onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-ghost">
            <Plus size={16} /> Save Address
          </button>
        </form>
      )}

      {error && <div className="error-text" style={{ marginBottom: '1rem' }}>{error}</div>}

      <button
        type="button"
        className="btn btn-primary"
        style={{ width: '100%', padding: '0.9rem' }}
        disabled={items.length === 0 || !selectedId}
        onClick={handlePlaceOrder}
      >
        Place Order &mdash; ${totalAmount}
      </button>
    </main>
  );
};

export default Checkout;
