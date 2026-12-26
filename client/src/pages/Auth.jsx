import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Auth = () => {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectByRole = (role) => {
    if (role === 'admin') navigate('/admin');
    else if (role === 'delivery') navigate('/delivery');
    else navigate('/orders');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup' && form.password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }

    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : { fullName: form.fullName, email: form.email, password: form.password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        setLoading(false);
        return setError(data.message || 'Authentication failed.');
      }

      saveSession(data);
      redirectByRole(data.user?.role);
    } catch {
      setError('Server unreachable. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container" style={{ padding: '4rem 1.5rem' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="order-card"
        style={{ maxWidth: '460px', margin: '0 auto', padding: '2rem' }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.5rem',
            background: 'var(--bg-obsidian)',
            padding: '0.35rem',
            borderRadius: '10px',
            border: '1px solid var(--border-subtle)',
            marginBottom: '1.5rem'
          }}
        >
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '0.55rem', border: 'none' }}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); }}
            className={`btn ${mode === 'signup' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ padding: '0.55rem', border: 'none' }}
          >
            Sign Up
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, x: mode === 'login' ? -12 : 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: mode === 'login' ? 12 : -12 }}
            transition={{ duration: 0.2 }}
          >
            <span className="hero-badge">
              {mode === 'login' ? 'Access Terminal' : 'New Customer'}
            </span>
            <h1 style={{ marginBottom: '1.25rem', fontSize: '1.85rem' }}>
              {mode === 'login' ? 'Sign In to Aero Labs' : 'Create Account'}
            </h1>

            <form className="form-grid" onSubmit={handleSubmit}>
              {mode === 'signup' && (
                <input
                  className="input"
                  placeholder="Full Name"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              )}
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
                placeholder={mode === 'signup' ? 'Password (min 6 chars)' : 'Password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />

              {error && <div className="error-text">{error}</div>}

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {mode === 'login' ? <LogIn size={17} /> : <UserPlus size={17} />}
                {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
              </motion.button>
            </form>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </main>
  );
};

export default Auth;
