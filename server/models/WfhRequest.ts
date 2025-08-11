import mongoose, { Schema, Document } from 'mongoose';

export interface IWfhRequest extends Document {
  _id: string;
  userId: string;
  managerId: string;
  startDate: string;
  endDate: string;
  reason?: string;
  status: 'pending' | 'approved' | 'denied';
  approvedBy?: string;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WfhRequestSchema = new Schema<IWfhRequest>({
  userId: {
    type: String,
    ref: 'User',
    required: true
  },
  managerId: {
    type: String,
    ref: 'User',
    required: true
  },
  startDate: {
    type: String,
    required: true
  },
  endDate: {
    type: String,
    required: true
  },
  reason: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'denied'],
    default: 'pending'
  },
  approvedBy: {
    type: String,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for performance
WfhRequestSchema.index({ userId: 1 });
WfhRequestSchema.index({ managerId: 1 });
WfhRequestSchema.index({ status: 1 });
WfhRequestSchema.index({ startDate: 1, endDate: 1 });

export const WfhRequest = mongoose.model<IWfhRequest>('WfhRequest', WfhRequestSchema);