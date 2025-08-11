import mongoose, { Schema, Document } from 'mongoose';

export interface ISchedule extends Document {
  _id: string;
  userId: string;
  date: string;
  location: 'office' | 'home' | 'hybrid';
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ScheduleSchema = new Schema<ISchedule>({
  userId: {
    type: String,
    ref: 'User',
    required: true
  },
  date: {
    type: String,
    required: true
  },
  location: {
    type: String,
    enum: ['office', 'home', 'hybrid'],
    required: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Indexes for performance
ScheduleSchema.index({ userId: 1 });
ScheduleSchema.index({ date: 1 });
ScheduleSchema.index({ location: 1 });

export const Schedule = mongoose.model<ISchedule>('Schedule', ScheduleSchema);