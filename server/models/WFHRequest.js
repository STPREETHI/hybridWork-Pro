const mongoose = require('mongoose');

const wfhRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  reason: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'denied'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  approvedAt: {
    type: Date,
    default: null
  },
  comments: {
    type: String,
    default: ''
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  type: {
    type: String,
    enum: ['full-day', 'half-day', 'flexible'],
    default: 'full-day'
  },
  recurring: {
    isRecurring: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['weekly', 'monthly'],
      default: null
    },
    endRecurrence: {
      type: Date,
      default: null
    }
  }
}, {
  timestamps: true
});

// Indexes for performance
wfhRequestSchema.index({ userId: 1, status: 1 });
wfhRequestSchema.index({ startDate: 1, endDate: 1 });
wfhRequestSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('WFHRequest', wfhRequestSchema);