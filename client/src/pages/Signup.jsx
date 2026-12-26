import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) return setError(data.message || 'Signup failed.');
      saveSession(data);
      navigate('/orders');
    } catch {
      setError('Server unreachable. Make sure backend is running.');
    }
  };

  return (
    <main className="container" style={{ padding: '3.5rem 1.5rem' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="order-card"
        style={{ maxWidth: '460px', margin: '0 auto' }}
      >
        <span className="hero-badge">New Operative</span>
        <h1 style={{ marginBottom: '1.25rem' }}>Create Account</h1>
        <form className="form-grid" onSubmit={handleSubmit}>
          <input
            className="input"
            placeholder="Full Name"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
          <input
            className="input"
            type="email"
            placeholder="Email Address"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            className="input"
            type="password"
            placeholder="Password (min 6 chars)"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          {error && <div className="error-text">{error}</div>}
          <motion.button whileTap={{ scale: 0.96 }} type="submit" className="btn btn-primary">
            <UserPlus size={17} /> Sign Up
          </motion.button>
        </form>
        <p style={{ color: 'var(--text-muted)', marginTop: '1.25rem', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent-cyan)' }}>Sign in</Link>
        </p>
      </motion.div>
    </main>
  );
};

export default Signup;
