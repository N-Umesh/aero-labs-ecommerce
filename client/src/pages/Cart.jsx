import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const { items, updateQuantity, totalAmount } = useCart();

  return (
    <main className="container" style={{ padding: '2.5rem 1.5rem 4rem' }}>
      <h1 style={{ marginBottom: '1.5rem' }}>Your Cart</h1>
      {items.length === 0 ? (
        <div>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Your cart is empty.
          </p>
          <Link to="/catalog" className="btn btn-primary">
            Browse Hardware
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', maxWidth: '720px' }}>
          {items.map((item) => (
            <div
              key={item._id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
                padding: '1rem 1.25rem',
                background: 'var(--surface-carbon)',
                borderRadius: '12px',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '200px' }}>
                <img
                  src={
                    item.image ||
                    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80'
                  }
                  alt={item.name}
                  style={{
                    width: '68px',
                    height: '68px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-obsidian)',
                    flexShrink: 0
                  }}
                />
                <div>
                  <strong>{item.name}</strong>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    ${item.price} each
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  className="btn btn-ghost"
                  onClick={() => updateQuantity(item._id, -1)}
                  style={{ padding: '0.4rem 0.8rem' }}
                >
                  -
                </button>
                <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: 600 }}>
                  {item.quantity}
                </span>
                <button
                  className="btn btn-ghost"
                  onClick={() => updateQuantity(item._id, 1)}
                  style={{ padding: '0.4rem 0.8rem' }}
                >
                  +
                </button>
              </div>
            </div>
          ))}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginTop: '1rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-subtle)'
            }}
          >
            <h2>
              Total: <span className="chameleon-text">${totalAmount}</span>
            </h2>
            <Link to="/checkout" className="btn btn-primary">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </main>
  );
};

export default Cart;
