import mongoose, { Document, Schema } from 'mongoose';

export interface IActivityLog extends Document {
  userId: mongoose.Types.ObjectId;
  action: 'job_posted' | 'job_applied' | 'job_completed' | 'trade_created' | 'trade_offer_made' | 'trade_completed' | 'news_published' | 'news_submitted' | 'comment_posted' | 'user_registered' | 'user_login' | 'subscription_created';
  module: 'jobs' | 'trades' | 'pulse' | 'users' | 'auth';
  metadata: any;
}

const activityLogSchema = new Schema<IActivityLog>({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      'job_posted',
      'job_applied',
      'job_completed',
      'trade_created',
      'trade_offer_made',
      'trade_completed',
      'news_published',
      'news_submitted',
      'comment_posted',
      'user_registered',
      'user_login',
      'subscription_created'
    ]
  },
  module: {
    type: String,
    required: true,
    enum: ['jobs', 'trades', 'pulse', 'users', 'auth']
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes
activityLogSchema.index({ userId: 1 });
activityLogSchema.index({ action: 1 });
activityLogSchema.index({ module: 1 });
activityLogSchema.index({ createdAt: -1 });

export default mongoose.models.ActivityLog || mongoose.model<IActivityLog>('ActivityLog', activityLogSchema);