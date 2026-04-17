import mongoose, { Document, Schema } from 'mongoose';

export interface IJob extends Document {
  title: string;
  description: string;
  postedBy: mongoose.Types.ObjectId;
  status: 'posted' | 'in_progress' | 'completed' | 'verified' | 'cancelled';
  skills: string[];
  budget: number;
  applicants: mongoose.Types.ObjectId[];
  deadline: Date;
  category: string;
  location: string;
  isRemote: boolean;
  completedAt?: Date;
  tags: string[];
  deletedAt?: Date;
  daysUntilDeadline: number | null;
}

const jobSchema = new Schema<IJob>({
  title: {
    type: String,
    required: true,
    trim: true,
    maxLength: 200
  },
  description: {
    type: String,
    required: true,
    maxLength: 2000
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['posted', 'in_progress', 'completed', 'verified', 'cancelled'],
    default: 'posted'
  },
  skills: [{
    type: String,
    trim: true
  }],
  budget: {
    type: Number,
    required: true,
    min: 0
  },
  applicants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  }],
  deadline: {
    type: Date,
    required: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  isRemote: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date,
    default: null
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  deletedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
jobSchema.index({ postedBy: 1 });
jobSchema.index({ status: 1 });
jobSchema.index({ category: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ deadline: 1 });
jobSchema.index({ budget: 1 });
jobSchema.index({ createdAt: -1 });
jobSchema.index({ tags: 1 });
jobSchema.index({ title: 'text', description: 'text' });

// Virtual for days until deadline
jobSchema.virtual('daysUntilDeadline').get(function() {
  if (!this.deadline) return null;
  const now = new Date();
  const diffTime = this.deadline - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

jobSchema.set('toJSON', { virtuals: true });

export default mongoose.models.Job || mongoose.model<IJob>('Job', jobSchema);