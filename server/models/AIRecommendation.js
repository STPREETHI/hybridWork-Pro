const mongoose = require('mongoose');

const aiRecommendationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  recommendedLocation: {
    type: String,
    enum: ['office', 'home', 'hybrid'],
    required: true
  },
  confidence: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  factors: {
    weather: {
      condition: String,
      temperature: Number,
      description: String,
      score: Number
    },
    productivity: {
      historicalScore: Number,
      preferredLocation: String,
      score: Number
    },
    team: {
      officeCount: Number,
      homeCount: Number,
      meetings: Number,
      score: Number
    },
    commute: {
      traffic: String,
      duration: Number,
      cost: Number,
      score: Number
    }
  },
  reasoning: {
    type: String,
    required: true
  },
  isAccepted: {
    type: Boolean,
    default: null
  },
  acceptedAt: {
    type: Date,
    default: null
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    comments: {
      type: String,
      default: ''
    }
  },
  expiresAt: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
});

// Indexes for performance
aiRecommendationSchema.index({ userId: 1, date: 1 });
aiRecommendationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
aiRecommendationSchema.index({ priority: 1, createdAt: -1 });

module.exports = mongoose.model('AIRecommendation', aiRecommendationSchema);