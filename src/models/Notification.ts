import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type: 'job_update' | 'job_application' | 'job_accepted' | 'job_rejected' | 'trade_offer' | 'trade_accepted' | 'trade_rejected' | 'news_alert' | 'subscription_post' | 'comment_reply' | 'reputation_change';
  message: string;
  isRead: boolean;
  link: string;
  relatedId?: mongoose.Types.ObjectId;
  relatedType?: 'job' | 'trade' | 'pulseItem' | 'comment' | 'user';
  readAt?: Date;
  markAsRead(): Promise<INotification>;
}

const notificationSchema = new Schema<INotification>({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: [
      'job_update',
      'job_application',
      'job_accepted',
      'job_rejected',
      'trade_offer',
      'trade_accepted',
      'trade_rejected',
      'news_alert',
      'subscription_post',
      'comment_reply',
      'reputation_change'
    ]
  },
  message: {
    type: String,
    required: true,
    maxLength: 500
  },
  isRead: {
    type: Boolean,
    default: false
  },
  link: {
    type: String,
    default: ''
  },
  relatedId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  relatedType: {
    type: String,
    enum: ['job', 'trade', 'pulseItem', 'comment', 'user'],
    default: null
  },
  readAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
notificationSchema.index({ userId: 1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ isRead: 1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ relatedId: 1, relatedType: 1 });

// Method to mark as read
notificationSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

export default mongoose.models.Notification || mongoose.model<INotification>('Notification', notificationSchema);