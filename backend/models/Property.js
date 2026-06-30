const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    propertyType: {
      type: String,
      enum: ['apartment', 'house', 'villa', 'commercial', 'land', 'office'],
      required: true,
    },
    listingType: {
      type: String,
      enum: ['sale', 'rent'],
      default: 'sale',
    },
    price: { type: Number, required: true },
    bedrooms: { type: Number, default: 0 },
    bathrooms: { type: Number, default: 0 },
    area: { type: Number, required: true },
    areaUnit: { type: String, enum: ['sqft', 'sqm'], default: 'sqft' },
    furnished: {
      type: String,
      enum: ['furnished', 'semi-furnished', 'unfurnished'],
      default: 'unfurnished',
    },
    readyToMove: { type: Boolean, default: false },
    amenities: [String],
    images: [
      {
        url: String,
        publicId: String,
        isPrimary: { type: Boolean, default: false },
      },
    ],
    address: {
      street: String,
      city: { type: String, required: true },
      state: String,
      zipCode: String,
      country: { type: String, default: 'India' },
      location: String,
    },
    coordinates: {
      lat: Number,
      lng: Number,
    },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'sold', 'rented'],
      default: 'pending',
    },
    isFeatured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    rejectionReason: String,
  },
  { timestamps: true }
);

propertySchema.index({ 'address.city': 1, propertyType: 1, price: 1 });
propertySchema.index({ title: 'text', description: 'text', 'address.city': 'text' });

module.exports = mongoose.model('Property', propertySchema);
