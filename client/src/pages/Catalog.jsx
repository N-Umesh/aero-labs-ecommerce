import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import { fallbackProducts } from '../data/fallbackProducts';

const CATEGORIES = ['All', 'Audio', 'Wearables', 'Peripherals', 'Optics'];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 }
  }
};

const Catalog = () => {
  const [products, setProducts] = useState(fallbackProducts);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setProducts(data);
      })
      .catch(() => {});
  }, []);

  const filtered = products.filter((p) => {
    const matchesCat = category === 'All' || p.category === category;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <main className="container" style={{ paddingTop: '2.5rem' }}>
      <h1 style={{ marginBottom: '1rem' }}>Hardware Catalog ({filtered.length})</h1>
      <div className="filter-bar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`pill ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
        <input
          className="input"
          style={{ maxWidth: '260px', marginLeft: 'auto' }}
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <motion.div
        className="grid"
        variants={containerVariants}
        initial="hidden"
        animate="show"
        key={category}
      >
        {filtered.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </motion.div>
    </main>
  );
};

export default Catalog;
