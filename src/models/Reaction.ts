import mongoose, { Document, Schema } from 'mongoose';

export interface IReaction extends Document {
  userId: mongoose.Types.ObjectId;
  targetId: mongoose.Types.ObjectId;
  targetType: 'pulseItem' | 'comment' | 'tradeListing' | 'job';
  type: 'like' | 'save' | 'share';
}

const reactionSchema = new Schema<IReaction>({
  userId: {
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
    enum: ['pulseItem', 'comment', 'tradeListing', 'job']
  },
  type: {
    type: String,
    required: true,
    enum: ['like', 'save', 'share']
  }
}, {
  timestamps: true
});

// Indexes
reactionSchema.index({ targetId: 1, targetType: 1 });
reactionSchema.index({ userId: 1 });
reactionSchema.index({ type: 1 });
reactionSchema.index({ createdAt: -1 });

// Compound index to prevent duplicate reactions
reactionSchema.index({ userId: 1, targetId: 1, targetType: 1, type: 1 }, { unique: true });

export default mongoose.models.Reaction || mongoose.model<IReaction>('Reaction', reactionSchema);