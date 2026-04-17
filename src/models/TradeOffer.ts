import mongoose, { Document, Schema } from 'mongoose';

export interface ITradeOffer extends Document {
  listingId: mongoose.Types.ObjectId;
  fromUser: mongoose.Types.ObjectId;
  toUser: mongoose.Types.ObjectId;
  offerDetails: {
    price: number;
    message: string;
    tradeItems: string[];
  };
  status: 'pending' | 'accepted' | 'rejected' | 'counter_offered' | 'completed';
  history: Array<{
    action: string;
    details: any;
    timestamp: Date;
  }>;
  addHistoryEntry(action: string, details?: any): Promise<ITradeOffer>;
}

const tradeOfferSchema = new Schema<ITradeOffer>({
  listingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TradeListing',
    required: true
  },
  fromUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  toUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  offerDetails: {
    price: {
      type: Number,
      required: true,
      min: 0
    },
    message: {
      type: String,
      maxLength: 500,
      default: ''
    },
    tradeItems: [{
      type: String,
      trim: true
    }]
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'accepted', 'rejected', 'counter_offered', 'completed'],
    default: 'pending'
  },
  history: [{
    action: {
      type: String,
      required: true
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Indexes
tradeOfferSchema.index({ listingId: 1 });
tradeOfferSchema.index({ fromUser: 1 });
tradeOfferSchema.index({ toUser: 1 });
tradeOfferSchema.index({ status: 1 });
tradeOfferSchema.index({ createdAt: -1 });

// Method to add history entry
tradeOfferSchema.methods.addHistoryEntry = function(action, details = {}) {
  this.history.push({
    action,
    details,
    timestamp: new Date()
  });
  return this.save();
};

export default mongoose.models.TradeOffer || mongoose.model<ITradeOffer>('TradeOffer', tradeOfferSchema);