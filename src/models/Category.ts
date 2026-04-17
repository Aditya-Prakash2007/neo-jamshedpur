import mongoose, { Document, Schema } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  type: 'job' | 'trade' | 'news';
  description: string;
  isActive: boolean;
}

const categorySchema = new Schema<ICategory>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxLength: 100
  },
  type: {
    type: String,
    required: true,
    enum: ['job', 'trade', 'news']
  },
  description: {
    type: String,
    maxLength: 500,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
categorySchema.index({ type: 1 });
categorySchema.index({ isActive: 1 });
categorySchema.index({ name: 1, type: 1 }, { unique: true });

export default mongoose.models.Category || mongoose.model<ICategory>('Category', categorySchema);