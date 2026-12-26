import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Package,
  LogOut,
  User,
  Menu,
  X,
  Shield,
  Truck
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { totalCount } = useCart();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const displayName =
    user?.fullName?.split(' ')[0] || user?.email?.split('@')[0] || 'User';

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <NavLink to="/" className="brand" onClick={closeMenu}>
          <span
            className="chameleon-bg"
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              display: 'inline-block'
            }}
          />
          AERO<span>LABS</span>
        </NavLink>

        {/* Desktop Links */}
        <nav className="nav-links desktop-only">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/catalog">Catalog</NavLink>
          <NavLink
            to="/orders"
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <Package size={17} /> Orders
          </NavLink>

          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
            >
              <Shield size={17} /> Admin
            </NavLink>
          )}

          {user?.role === 'delivery' && (
            <NavLink
              to="/delivery"
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
            >
              <Truck size={17} /> Delivery
            </NavLink>
          )}

          <NavLink
            to="/cart"
            className="btn btn-primary"
            style={{ padding: '0.45rem 0.95rem', fontSize: '0.88rem' }}
          >
            <ShoppingBag size={16} /> Bag ({totalCount})
          </NavLink>

          {user ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={logout}
              style={{ padding: '0.45rem 0.95rem', fontSize: '0.88rem' }}
            >
              <LogOut size={15} /> Logout ({displayName})
            </button>
          ) : (
            <NavLink
              to="/auth"
              className="btn btn-ghost"
              style={{ padding: '0.45rem 0.95rem', fontSize: '0.88rem' }}
            >
              <User size={15} /> Sign In
            </NavLink>
          )}
        </nav>

        {/* Mobile Right Controls (Bag + Hamburger) */}
        <div className="mobile-controls">
          <NavLink
            to="/cart"
            onClick={closeMenu}
            className="btn btn-primary"
            style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
          >
            <ShoppingBag size={16} /> ({totalCount})
          </NavLink>
          <button
            type="button"
            aria-label="Toggle menu"
            className="btn btn-ghost"
            onClick={() => setMenuOpen((prev) => !prev)}
            style={{ padding: '0.45rem' }}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Dropdown Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="mobile-menu"
          >
            <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
            <NavLink to="/catalog" onClick={closeMenu}>Catalog</NavLink>
            <NavLink to="/orders" onClick={closeMenu}>Orders &amp; Tracking</NavLink>

            {user?.role === 'admin' && (
              <NavLink to="/admin" onClick={closeMenu}>Admin Dashboard</NavLink>
            )}

            {user?.role === 'delivery' && (
              <NavLink to="/delivery" onClick={closeMenu}>Delivery Hub</NavLink>
            )}

            {user ? (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  logout();
                  closeMenu();
                }}
                style={{ width: '100%', justifyContent: 'flex-start' }}
              >
                <LogOut size={16} /> Logout ({displayName})
              </button>
            ) : (
              <NavLink
                to="/auth"
                onClick={closeMenu}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                <User size={16} /> Sign In / Sign Up
              </NavLink>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
