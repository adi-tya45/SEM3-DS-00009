require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const seedSuperAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = process.env.SUPERADMIN_EMAIL || 'admin@campusos.edu';
    const rawPassword = process.env.SUPERADMIN_PASSWORD || 'SuperAdmin@123';

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(rawPassword, salt);

    const admin = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      {
        name: 'CampusOS Super Admin',
        email: email.toLowerCase(),
        password: hashedPassword,
        role: 'superadmin',
        status: 'approved',
        department: 'Administration',
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    console.log(`Super Admin ready: ${admin.email} (role: ${admin.role}, status: ${admin.status})`);
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed Super Admin:', error.message);
    process.exit(1);
  }
};

seedSuperAdmin();
