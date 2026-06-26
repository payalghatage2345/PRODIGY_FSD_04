/**
 * Admin Seeder Script
 * Creates the default admin user in MongoDB
 *
 * Usage:
 *   cd backend
 *   node utils/seedAdmin.js
 *
 * Make sure MONGO_URI is set in backend/.env first.
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const adminEmail = 'admin@prodigy.com';
    const existing = await User.findOne({ email: adminEmail });

    if (existing) {
      console.log('⚠️  Admin user already exists:', existing.email);
      console.log('   Role:', existing.role);
      console.log('   To reset, manually delete the user from MongoDB and re-run this script.');
    } else {
      const admin = await User.create({
        name: 'Admin',
        email: adminEmail,
        password: 'admin123',
        role: 'admin',
        bio: 'ProdigyChat System Administrator',
      });
      console.log('✅ Admin user created successfully!');
      console.log('   Email   :', admin.email);
      console.log('   Password: admin123');
      console.log('   Role    :', admin.role);
      console.log('\n⚠️  Change the admin password after first login!');
    }
  } catch (err) {
    console.error('❌ Seeder error:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
};

seedAdmin();
