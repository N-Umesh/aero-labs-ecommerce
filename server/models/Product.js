const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: {
      type: String,
      required: true,
      enum: ['Audio', 'Wearables', 'Peripherals', 'Optics']
    },
    price: { type: Number, required: true, min: 0 },
    accentColor: { type: String, default: '#00F0FF' },
    tagline: { type: String, required: true },
    description: { type: String, required: true },
    specs: [{ label: String, value: String }],
    image: { type: String, required: true },
    stock: { type: Number, default: 25, min: 0 },
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
