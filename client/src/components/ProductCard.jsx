import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  return (
    <motion.article
      className="card"
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
    >
      <Link to={`/product/${product.slug}`}>
        <img src={product.image} alt={product.name} className="card-img" />
      </Link>
      <div className="card-body">
        <div className="card-meta">
          <span>{product.category}</span>
          <span>In Stock</span>
        </div>
        <Link to={`/product/${product.slug}`}>
          <h3>{product.name}</h3>
        </Link>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', flex: 1 }}>
          {product.tagline}
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
          <span className="card-price">${product.price}</span>
          <button className="btn btn-primary" onClick={() => addToCart(product)}>
            <Plus size={16} /> Add
          </button>
        </div>
      </div>
    </motion.article>
  );
};

export default ProductCard;
