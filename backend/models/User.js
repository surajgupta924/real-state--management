const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, trim: true },
    avatar: { type: String, default: '' },
    role: {
      type: String,
      enum: ['admin', 'agent', 'buyer'],
      default: 'buyer',
    },
    isBlocked: { type: Boolean, default: false },
    refreshToken: { type: String, select: false },
    // Agent-specific fields
    licenseNumber: { type: String },
    agency: { type: String },
    bio: { type: String, maxlength: 1000 },
    experience: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    // Buyer-specific fields
    address: { type: String },
    city: { type: String },
    preferences: {
      propertyTypes: [String],
      budgetMin: Number,
      budgetMax: Number,
      locations: [String],
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
