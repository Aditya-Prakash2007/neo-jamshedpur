import mongoose, { Document, Schema } from 'mongoose';

export interface ISubscription extends Document {
  subscriberId: mongoose.Types.ObjectId;
  publisherId: mongoose.Types.ObjectId;
  isActive: boolean;
  notificationsEnabled: boolean;
  subscribedAt: Date;
  unsubscribedAt?: Date;
  unsubscribe(): Promise<ISubscription>;
  resubscribe(): Promise<ISubscription>;
}

const subscriptionSchema = new Schema<ISubscription>({
  subscriberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  publisherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  notificationsEnabled: {
    type: Boolean,
    default: true
  },
  subscribedAt: {
    type: Date,
    default: Date.now
  },
  unsubscribedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
subscriptionSchema.index({ subscriberId: 1 });
subscriptionSchema.index({ publisherId: 1 });
subscriptionSchema.index({ isActive: 1 });
subscriptionSchema.index({ subscribedAt: -1 });

// Compound index to prevent duplicate subscriptions
subscriptionSchema.index({ subscriberId: 1, publisherId: 1 }, { unique: true });

// Method to unsubscribe
subscriptionSchema.methods.unsubscribe = function() {
  this.isActive = false;
  this.unsubscribedAt = new Date();
  return this.save();
};

// Method to resubscribe
subscriptionSchema.methods.resubscribe = function() {
  this.isActive = true;
  this.unsubscribedAt = null;
  return this.save();
};

export default mongoose.models.Subscription || mongoose.model<ISubscription>('Subscription', subscriptionSchema);