import mongoose, { Document, Schema } from 'mongoose';

export interface IPulseItem extends Document {
  type: 'alert' | 'news' | 'social' | 'user_submission';
  title: string;
  content: string;
  author: mongoose.Types.ObjectId;
  publisherId?: mongoose.Types.ObjectId;
  priority: 'critical' | 'high' | 'normal' | 'low';
  tags: string[];
  isActive: boolean;
  viewCount: number;
  status: 'draft' | 'published' | 'archived' | 'removed';
  submittedBy?: mongoose.Types.ObjectId;
  verifiedAt?: Date;
  expiresAt?: Date;
  deletedAt?: Date;
  isExpired: boolean;
  incrementViewCount(): Promise<IPulseItem>;
}

const pulseItemSchema = new Schema<IPulseItem>({
  type: {
    type: String,
    required: true,
    enum: ['alert', 'news', 'social', 'user_submission']
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxLength: 300
  },
  content: {
    type: String,
    required: true,
    maxLength: 5000
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  publisherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  priority: {
    type: String,
    required: true,
    enum: ['critical', 'high', 'normal', 'low'],
    default: 'normal'
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  viewCount: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    required: true,
    enum: ['draft', 'published', 'archived', 'removed'],
    default: 'draft'
  },
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  verifiedAt: {
    type: Date,
    default: null
  },
  expiresAt: {
    type: Date,
    default: null
  },
  deletedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
pulseItemSchema.index({ type: 1 });
pulseItemSchema.index({ author: 1 });
pulseItemSchema.index({ publisherId: 1 });
pulseItemSchema.index({ priority: 1 });
pulseItemSchema.index({ status: 1 });
pulseItemSchema.index({ isActive: 1 });
pulseItemSchema.index({ createdAt: -1 });
pulseItemSchema.index({ expiresAt: 1 });
pulseItemSchema.index({ tags: 1 });
pulseItemSchema.index({ title: 'text', content: 'text' });

// Virtual to check if item is expired
pulseItemSchema.virtual('isExpired').get(function() {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
});

// Method to increment view count
pulseItemSchema.methods.incrementViewCount = function() {
  this.viewCount += 1;
  return this.save();
};

pulseItemSchema.set('toJSON', { virtuals: true });

export default mongoose.models.PulseItem || mongoose.model<IPulseItem>('PulseItem', pulseItemSchema);