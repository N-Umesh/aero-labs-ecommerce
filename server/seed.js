require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'Aero Pulse X1',
    slug: 'aero-pulse-x1',
    category: 'Audio',
    price: 349,
    accentColor: '#00F0FF',
    tagline: 'Zero-latency spatial acoustic flagship.',
    description: 'Precision-milled titanium drivers with adaptive neural noise cancellation and 48-hour obsidian battery cell.',
    specs: [
      { label: 'Driver', value: '50mm Beryllium' },
      { label: 'Battery', value: '48 Hours ANC' },
      { label: 'Latency', value: '< 12ms Lossless' }
    ],
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    stock: 18,
    featured: true
  },
  {
    name: 'Obsidian Chrono S',
    slug: 'obsidian-chrono-s',
    category: 'Wearables',
    price: 499,
    accentColor: '#7B2CBF',
    tagline: 'Sapphire biometric telemetry on your wrist.',
    description: 'Forged carbon chassis with micro-OLED edge-to-edge display and continuous VO2/HRV biometric engine.',
    specs: [
      { label: 'Case', value: 'Forged Carbon 44mm' },
      { label: 'Display', value: 'Micro-OLED 2000 nits' },
      { label: 'Water Rating', value: '10 ATM' }
    ],
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    stock: 12,
    featured: true
  },
  {
    name: 'Kinetix 65 Mechanical',
    slug: 'kinetix-65-mechanical',
    category: 'Peripherals',
    price: 229,
    accentColor: '#00F0FF',
    tagline: 'Hall-effect magnetic actuation with CNC chassis.',
    description: 'Rapid-trigger adjustable actuation from 0.1mm to 4.0mm in a bead-blasted anodized aluminum frame.',
    specs: [
      { label: 'Switches', value: 'Magnetic Hall-Effect' },
      { label: 'Polling Rate', value: '8000 Hz' },
      { label: 'Layout', value: '65% Compact' }
    ],
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    stock: 30,
    featured: true
  },
  {
    name: 'Vortex HUD Visor',
    slug: 'vortex-hud-visor',
    category: 'Optics',
    price: 699,
    accentColor: '#FF2A85',
    tagline: 'Ultra-lightweight AR waveguide eyewear.',
    description: 'Dual micro-projector waveguides delivering a 120-inch virtual workspace at just 68 grams.',
    specs: [
      { label: 'Weight', value: '68 Grams' },
      { label: 'Refresh Rate', value: '120 Hz' },
      { label: 'FOV', value: '52 Degrees' }
    ],
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80',
    stock: 9,
    featured: false
  }
];

const seedData = async () => {
  await connectDB();
  await Product.deleteMany({});
  await Product.insertMany(sampleProducts);
  console.log('Aero Labs database seeded successfully.');
  await mongoose.connection.close();
};

seedData();
