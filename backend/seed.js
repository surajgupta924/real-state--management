require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/db');

const seed = async () => {
  await connectDB();

  const adminExists = await User.findOne({ email: 'admin@smartrealestate.com' });
  if (!adminExists) {
    await User.create({
      name: 'Admin User',
      email: 'admin@smartrealestate.com',
      password: 'Admin@123',
      role: 'admin',
      phone: '+1234567890',
    });
    console.log('Admin user created: admin@smartrealestate.com / Admin@123');
  }

  const agentExists = await User.findOne({ email: 'agent@smartrealestate.com' });
  if (!agentExists) {
    await User.create({
      name: 'John Agent',
      email: 'agent@smartrealestate.com',
      password: 'Agent@123',
      role: 'agent',
      phone: '+1234567891',
      licenseNumber: 'RE-2024-001',
      agency: 'Smart Realty',
      bio: 'Experienced real estate agent with 10+ years in residential properties.',
      experience: 10,
    });
    console.log('Agent user created: agent@smartrealestate.com / Agent@123');
  }

  console.log('Seed completed');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
