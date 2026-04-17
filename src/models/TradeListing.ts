import mongoose, { Document, Schema } from 'mongoose';

export interface ITradeListing extends Document {
  title: string;
  description: string;
  listedBy: mongoose.Types.ObjectId;
  images: string[];
  price: number;
  category: string;
  condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
  status: 'active' | 'sold' | 'inactive' | 'removed';
  location: string;
  isActive: boolean;
  viewCount: number;
  deletedAt?: Date;
  incrementViewCount(): Promise<ITradeListing>;
}

const tradeListingSchema = new Schema<ITradeListing>({
  title: {
    type: String,
    required: true,
    trim: true,
    maxLength: 200
  },
  description: {
    type: String,
    required: true,
    maxLength: 1000
  },
  listedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  images: [{
    type: String,
    trim: true
  }],
  price: {
    type: Number,
    required: true,
    min: 0
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  condition: {
    type: String,
    required: true,
    enum: ['new', 'like_new', 'good', 'fair', 'poor']
  },
  status: {
    type: String,
    required: true,
    enum: ['active', 'sold', 'inactive', 'removed'],
    default: 'active'
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  viewCount: {
    type: Number,
    default: 0,
    min: 0
  },
  deletedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
tradeListingSchema.index({ listedBy: 1 });
tradeListingSchema.index({ category: 1 });
tradeListingSchema.index({ status: 1 });
tradeListingSchema.index({ location: 1 });
tradeListingSchema.index({ price: 1 });
tradeListingSchema.index({ condition: 1 });
tradeListingSchema.index({ isActive: 1 });
tradeListingSchema.index({ createdAt: -1 });
tradeListingSchema.index({ title: 'text', description: 'text' });

// Method to increment view count
tradeListingSchema.methods.incrementViewCount = function() {
  this.viewCount += 1;
  return this.save();
};

export default mongoose.models.TradeListing || mongoose.model<ITradeListing>('TradeListing', tradeListingSchema);