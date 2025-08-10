const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  location: {
    type: String,
    required: true,
    enum: ['office', 'home', 'hybrid', 'client-site']
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'confirmed'
  },
  notes: {
    type: String,
    default: ''
  },
  actualLocation: {
    type: String,
    enum: ['office', 'home', 'hybrid', 'client-site'],
    default: null
  },
  checkInTime: {
    type: Date,
    default: null
  },
  checkOutTime: {
    type: Date,
    default: null
  },
  productivity: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    notes: {
      type: String,
      default: ''
    }
  }
}, {
  timestamps: true
});

// Compound index for user and date
scheduleSchema.index({ userId: 1, date: 1 }, { unique: true });
scheduleSchema.index({ date: 1 });
scheduleSchema.index({ location: 1 });

module.exports = mongoose.model('Schedule', scheduleSchema);