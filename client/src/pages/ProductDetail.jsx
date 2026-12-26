import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { fallbackProducts } from '../data/fallbackProducts';

const ProductDetail = () => {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(
    () => fallbackProducts.find((p) => p.slug === slug) || null
  );

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setProduct(data))
      .catch(() => {});
  }, [slug]);

  if (!product) {
    return (
      <main className="container" style={{ padding: '4rem 1.5rem' }}>
        <h2>Product not found.</h2>
        <Link to="/catalog" className="btn btn-ghost" style={{ marginTop: '1rem' }}>
          Back to Catalog
        </Link>
      </main>
    );
  }

  return (
    <main className="container" style={{ padding: '2.5rem 1.5rem 4rem' }}>
      <Link to="/catalog" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
        <motion.img
          src={product.image}
          alt={product.name}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ width: '100%', borderRadius: '18px', border: '1px solid var(--border-subtle)' }}
        />

        <div>
          <span className="hero-badge">{product.category}</span>
          <h1 style={{ fontSize: '2.4rem', marginBottom: '0.75rem' }}>{product.name}</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{product.description}</p>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--accent-cyan)' }}>
            ${product.price}
          </div>

          <div style={{ display: 'grid', gap: '0.6rem', marginBottom: '2rem' }}>
            {product.specs?.map((s) => (
              <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem 1rem', background: 'var(--surface-carbon)', borderRadius: '10px' }}>
                <span style={{ color: 'var(--text-muted)' }}>{s.label}</span>
                <strong>{s.value}</strong>
              </div>
            ))}
          </div>

          <button className="btn btn-primary" onClick={() => addToCart(product)}>
            <ShoppingBag size={18} /> Add to Cart
          </button>
        </div>
      </div>
    </main>
  );
};

export default ProductDetail;
