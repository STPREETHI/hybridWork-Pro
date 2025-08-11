import mongoose, { Schema, Document } from 'mongoose';

export interface IRecommendation extends Document {
  _id: string;
  userId: string;
  type: 'weather' | 'traffic' | 'productivity' | 'collaboration';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  suggestedLocation: 'office' | 'home';
  weatherData?: any;
  trafficData?: any;
  validUntil: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RecommendationSchema = new Schema<IRecommendation>({
  userId: {
    type: String,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['weather', 'traffic', 'productivity', 'collaboration'],
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  suggestedLocation: {
    type: String,
    enum: ['office', 'home'],
    required: true
  },
  weatherData: {
    type: Schema.Types.Mixed
  },
  trafficData: {
    type: Schema.Types.Mixed
  },
  validUntil: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for performance
RecommendationSchema.index({ userId: 1 });
RecommendationSchema.index({ type: 1 });
RecommendationSchema.index({ validUntil: 1 });
RecommendationSchema.index({ isActive: 1 });

export const Recommendation = mongoose.model<IRecommendation>('Recommendation', RecommendationSchema);