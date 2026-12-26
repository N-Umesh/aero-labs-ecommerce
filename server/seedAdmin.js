require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aerolabs');
    const email = 'admin@aerolabs.com';

    const exists = await User.findOne({ email });
    if (exists) {
      console.log('Admin already exists.');
      process.exit(0);
    }

    const password = await bcrypt.hash('Admin@123', 10);
    await User.create({
      fullName: 'Aero Admin',
      email,
      password,
      role: 'admin'
    });

    console.log('Admin created -> admin@aerolabs.com / Admin@123');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding admin:', err.message);
    process.exit(1);
  }
}

seedAdmin();
