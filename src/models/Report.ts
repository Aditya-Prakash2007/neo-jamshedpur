import mongoose, { Document, Schema } from 'mongoose';

export interface IReport extends Document {
  reportedBy: mongoose.Types.ObjectId;
  targetId: mongoose.Types.ObjectId;
  targetType: 'user' | 'job' | 'tradeListing' | 'pulseItem' | 'comment';
  reason: 'spam' | 'inappropriate_content' | 'harassment' | 'fake_listing' | 'scam' | 'violence' | 'hate_speech' | 'copyright_violation' | 'other';
  description: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  reviewedBy?: mongoose.Types.ObjectId;
  action?: 'no_action' | 'warning' | 'content_removed' | 'user_suspended' | 'user_banned';
  adminNotes: string;
  reviewedAt?: Date;
}

const reportSchema = new Schema<IReport>({
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  targetType: {
    type: String,
    required: true,
    enum: ['user', 'job', 'tradeListing', 'pulseItem', 'comment']
  },
  reason: {
    type: String,
    required: true,
    enum: [
      'spam',
      'inappropriate_content',
      'harassment',
      'fake_listing',
      'scam',
      'violence',
      'hate_speech',
      'copyright_violation',
      'other'
    ]
  },
  description: {
    type: String,
    maxLength: 1000,
    default: ''
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'reviewed', 'resolved', 'dismissed'],
    default: 'pending'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  action: {
    type: String,
    enum: ['no_action', 'warning', 'content_removed', 'user_suspended', 'user_banned'],
    default: null
  },
  adminNotes: {
    type: String,
    maxLength: 1000,
    default: ''
  },
  reviewedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
reportSchema.index({ reportedBy: 1 });
reportSchema.index({ targetId: 1, targetType: 1 });
reportSchema.index({ status: 1 });
reportSchema.index({ reviewedBy: 1 });
reportSchema.index({ createdAt: -1 });
reportSchema.index({ reason: 1 });

export default mongoose.models.Report || mongoose.model<IReport>('Report', reportSchema);