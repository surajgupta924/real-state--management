require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Property = require('../models/Property');
const Lead = require('../models/Lead');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await Promise.all([User.deleteMany(), Property.deleteMany(), Lead.deleteMany()]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@smartrealestate.com',
    password: 'admin123',
    phone: '9876543210',
    role: 'admin',
  });

  const agent = await User.create({
    name: 'John Agent',
    email: 'agent@smartrealestate.com',
    password: 'agent123',
    phone: '9876543211',
    role: 'agent',
    licenseNumber: 'RE-2024-001',
    agency: 'Smart Realty',
    bio: 'Experienced real estate agent with 10+ years in residential sales.',
    experience: 10,
  });

  const buyer = await User.create({
    name: 'Jane Buyer',
    email: 'buyer@smartrealestate.com',
    password: 'buyer123',
    phone: '9876543212',
    role: 'buyer',
    city: 'Mumbai',
  });

  const properties = await Property.insertMany([
    {
      title: 'Luxury 3BHK Apartment in Bandra',
      description: 'Spacious 3BHK apartment with sea view, modern amenities, and premium finishes in the heart of Bandra West.',
      propertyType: 'apartment',
      listingType: 'sale',
      price: 25000000,
      bedrooms: 3,
      bathrooms: 2,
      area: 1450,
      furnished: 'semi-furnished',
      readyToMove: true,
      amenities: ['Swimming Pool', 'Gym', 'Parking', 'Security', 'Power Backup'],
      images: [{ url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800', isPrimary: true }],
      address: { city: 'Mumbai', location: 'Bandra West', state: 'Maharashtra', country: 'India' },
      coordinates: { lat: 19.0596, lng: 72.8295 },
      agent: agent._id,
      status: 'approved',
      isFeatured: true,
      views: 245,
    },
    {
      title: 'Modern Villa in Whitefield',
      description: 'Beautiful 4BHK villa with private garden, modular kitchen, and smart home features.',
      propertyType: 'villa',
      listingType: 'sale',
      price: 18500000,
      bedrooms: 4,
      bathrooms: 4,
      area: 3200,
      furnished: 'furnished',
      readyToMove: true,
      amenities: ['Garden', 'Swimming Pool', 'Club House', 'Parking', 'CCTV'],
      images: [{ url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800', isPrimary: true }],
      address: { city: 'Bangalore', location: 'Whitefield', state: 'Karnataka', country: 'India' },
      coordinates: { lat: 12.9698, lng: 77.75 },
      agent: agent._id,
      status: 'approved',
      isFeatured: true,
      views: 189,
    },
    {
      title: 'Commercial Office Space in Gurgaon',
      description: 'Premium office space in Cyber City with excellent connectivity and modern infrastructure.',
      propertyType: 'office',
      listingType: 'rent',
      price: 150000,
      bedrooms: 0,
      bathrooms: 2,
      area: 2500,
      furnished: 'furnished',
      readyToMove: true,
      amenities: ['Elevator', 'Parking', 'Cafeteria', 'Conference Room', '24/7 Security'],
      images: [{ url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800', isPrimary: true }],
      address: { city: 'Gurgaon', location: 'Cyber City', state: 'Haryana', country: 'India' },
      coordinates: { lat: 28.4946, lng: 77.0889 },
      agent: agent._id,
      status: 'approved',
      isFeatured: false,
      views: 98,
    },
    {
      title: 'Cozy 2BHK Flat in Pune',
      description: 'Well-maintained 2BHK flat near Hinjewadi IT Park, ideal for working professionals.',
      propertyType: 'apartment',
      listingType: 'rent',
      price: 28000,
      bedrooms: 2,
      bathrooms: 2,
      area: 950,
      furnished: 'semi-furnished',
      readyToMove: true,
      amenities: ['Parking', 'Lift', 'Water Supply', 'Power Backup'],
      images: [{ url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', isPrimary: true }],
      address: { city: 'Pune', location: 'Hinjewadi', state: 'Maharashtra', country: 'India' },
      coordinates: { lat: 18.5912, lng: 73.7389 },
      agent: agent._id,
      status: 'approved',
      isFeatured: true,
      views: 156,
    },
  ]);

  await Lead.create({
    name: buyer.name,
    email: buyer.email,
    phone: buyer.phone,
    message: 'Interested in the Bandra apartment. Please share more details.',
    property: properties[0]._id,
    buyer: buyer._id,
    agent: agent._id,
    status: 'new',
    source: 'website',
  });

  console.log('Seed data created:');
  console.log('Admin: admin@smartrealestate.com / admin123');
  console.log('Agent: agent@smartrealestate.com / agent123');
  console.log('Buyer: buyer@smartrealestate.com / buyer123');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
