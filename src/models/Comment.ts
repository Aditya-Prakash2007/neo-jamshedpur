import mongoose, { Document, Schema } from 'mongoose';

export interface IComment extends Document {
  parentId: mongoose.Types.ObjectId;
  parentType: 'pulseItem' | 'tradeListing' | 'job';
  author: mongoose.Types.ObjectId;
  content: string;
  isActive: boolean;
  deletedAt?: Date;
}

const commentSchema = new Schema<IComment>({
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  parentType: {
    type: String,
    required: true,
    enum: ['pulseItem', 'tradeListing', 'job']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    maxLength: 1000
  },
  isActive: {
    type: Boolean,
    default: true
  },
  deletedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
commentSchema.index({ parentId: 1, parentType: 1 });
commentSchema.index({ author: 1 });
commentSchema.index({ isActive: 1 });
commentSchema.index({ createdAt: -1 });

export default mongoose.models.Comment || mongoose.model<IComment>('Comment', commentSchema);