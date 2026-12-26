import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { fallbackProducts } from '../data/fallbackProducts';

const HERO_SLIDES = [
  {
    id: 1,
    tag: 'DROP 01 // ACID LIME',
    title: 'Aero Vision Pro XR',
    description:
      'Dual 4K micro-OLED spatial VR/MR headset with 120Hz pancake optics, eye-tracking foveated rendering, and 12ms full-color passthrough.',
    price: '$1,299',
    slug: 'aero-vision-pro-xr',
    color: '#CCFF00',
    image:
      'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?auto=format&fit=crop&w=900&q=80',
    telemetry: 'DISPLAY: DUAL 4K MICRO-OLED // REFRESH: 120HZ'
  },
  {
    id: 2,
    tag: 'DROP 02 // CYBER CYAN',
    title: 'Aero MetaGlass AI',
    description:
      'Featherweight titanium smart glasses with 12MP POV camera, open-ear directional audio, and live multimodal AI translation.',
    price: '$449',
    slug: 'aero-metaglass-ai',
    color: '#00F0FF',
    image:
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
    telemetry: 'MASS: 44G // CAMERA: 12MP ULTRA-WIDE POV'
  },
  {
    id: 3,
    tag: 'DROP 03 // CRIMSON PULSE',
    title: 'TactileX Haptic VR Gloves',
    description:
      'Force-feedback exoskeleton gloves with 10 micro-actuators that simulate real object weight, texture, and resistance.',
    price: '$599',
    slug: 'tactilex-haptic-vr-gloves',
    color: '#FF2A5F',
    image:
      'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=900&q=80',
    telemetry: 'ACTUATORS: 10X FORCE-FEEDBACK // LATENCY: < 5MS'
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const Home = () => {
  const [featured, setFeatured] = useState(
    fallbackProducts.filter((p) => p.featured).slice(0, 6)
  );
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const activeSlide = HERO_SLIDES[current];

  // Sync Chameleon accent color with active carousel slide
  useEffect(() => {
    document.documentElement.style.setProperty('--accent-color', activeSlide.color);
  }, [activeSlide]);

  // Auto-advance carousel every 5 seconds unless hovered
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  // Fetch featured products from MongoDB
  useEffect(() => {
    fetch('/api/products?featured=true')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setFeatured(data.slice(0, 6));
        }
      })
      .catch(() => {});
  }, []);

  const prevSlide = () =>
    setCurrent((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () =>
    setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <main>
      {/* Animated Hero Stage Carousel */}
      <section
        className="hero-section"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="container">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="hero-grid"
            >
              <div>
                <div className="hero-badge">
                  <span
                    className="chameleon-bg"
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      display: 'inline-block'
                    }}
                  />
                  <span>{activeSlide.tag}</span>
                </div>

                <h1 className="hero-title">{activeSlide.title}</h1>
                <p className="hero-desc">{activeSlide.description}</p>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <Link to={`/product/${activeSlide.slug}`} className="btn btn-primary">
                    Acquire Drop — {activeSlide.price} <ArrowRight size={17} />
                  </Link>
                  <Link to="/catalog" className="btn btn-ghost">
                    Explore Full Catalog
                  </Link>
                </div>
              </div>

              {/* Floating Product Stage */}
              <div className="stage-box">
                <div
                  className="chameleon-glow"
                  style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
                />
                <img
                  src={activeSlide.image}
                  alt={activeSlide.title}
                  className="hero-float"
                />
                <div className="stage-telemetry">
                  <span style={{ color: 'var(--text-muted)' }}>{activeSlide.telemetry}</span>
                  <span className="chameleon-text">IN STOCK</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Carousel Controls & Slide Dots */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '2rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setCurrent(idx)}
                  style={{
                    width: current === idx ? 32 : 10,
                    height: 10,
                    borderRadius: '9999px',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor:
                      current === idx ? slide.color : 'var(--border-strong)',
                    transition: 'all 250ms ease'
                  }}
                />
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <button
                type="button"
                aria-label="Previous slide"
                className="btn btn-ghost"
                onClick={prevSlide}
                style={{ padding: '0.55rem' }}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                className="btn btn-ghost"
                onClick={nextSlide}
                style={{ padding: '0.55rem' }}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Drops Grid */}
      <section className="container" style={{ paddingTop: '3.5rem', paddingBottom: '2rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          <div>
            <span
              className="chameleon-text"
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase'
              }}
            >
              SEASON 04 // TELEMETRY
            </span>
            <h2 style={{ fontSize: '2rem', marginTop: '0.25rem' }}>Featured Drops</h2>
          </div>
          <Link
            to="/catalog"
            className="chameleon-text"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontWeight: 600,
              fontSize: '0.9rem'
            }}
          >
            View All Releases <ArrowUpRight size={17} />
          </Link>
        </div>

        <motion.div
          className="grid"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </motion.div>
      </section>
    </main>
  );
};

export default Home;
