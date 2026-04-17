import mongoose, { Document, Schema } from 'mongoose';

export interface IReputationEvent extends Document {
  userId: mongoose.Types.ObjectId;
  delta: number;
  reason: string;
  relatedId?: mongoose.Types.ObjectId;
  relatedType?: 'job' | 'trade' | 'pulseItem' | 'comment';
}

const reputationEventSchema = new Schema<IReputationEvent>({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  delta: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    required: true,
    maxLength: 200
  },
  relatedId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  relatedType: {
    type: String,
    enum: ['job', 'trade', 'pulseItem', 'comment'],
    default: null
  }
}, {
  timestamps: true
});

// Indexes
reputationEventSchema.index({ userId: 1 });
reputationEventSchema.index({ createdAt: -1 });
reputationEventSchema.index({ relatedId: 1, relatedType: 1 });
reputationEventSchema.index({ delta: 1 });

export default mongoose.models.ReputationEvent || mongoose.model<IReputationEvent>('ReputationEvent', reputationEventSchema);