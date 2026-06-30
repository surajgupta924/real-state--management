const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    message: { type: String },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['new', 'contacted', 'interested', 'site_visit', 'negotiation', 'closed', 'lost'],
      default: 'new',
    },
    source: {
      type: String,
      enum: ['website', 'referral', 'social', 'direct', 'other'],
      default: 'website',
    },
    notes: [
      {
        content: String,
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    followUps: [
      {
        scheduledAt: Date,
        note: String,
        completed: { type: Boolean, default: false },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    closedAt: Date,
    closedValue: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lead', leadSchema);
