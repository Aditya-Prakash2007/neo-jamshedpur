import mongoose, { Document, Schema } from 'mongoose';

export interface IUserSubmission extends Document {
  submittedBy: mongoose.Types.ObjectId;
  targetPublisher: mongoose.Types.ObjectId;
  title: string;
  content: string;
  images: string[];
  tags: string[];
  status: 'pending' | 'approved' | 'rejected' | 'published';
  reviewedBy?: mongoose.Types.ObjectId;
  reviewNotes: string;
  publishedAs?: mongoose.Types.ObjectId;
  submittedAt: Date;
  reviewedAt?: Date;
}

const userSubmissionSchema = new Schema<IUserSubmission>({
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetPublisher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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
  images: [{
    type: String,
    trim: true
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  status: {
    type: String,
    required: true,
    enum: ['pending', 'approved', 'rejected', 'published'],
    default: 'pending'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  reviewNotes: {
    type: String,
    maxLength: 1000,
    default: ''
  },
  publishedAs: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PulseItem',
    default: null
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  reviewedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
userSubmissionSchema.index({ submittedBy: 1 });
userSubmissionSchema.index({ targetPublisher: 1 });
userSubmissionSchema.index({ status: 1 });
userSubmissionSchema.index({ reviewedBy: 1 });
userSubmissionSchema.index({ submittedAt: -1 });
userSubmissionSchema.index({ title: 'text', content: 'text' });

export default mongoose.models.UserSubmission || mongoose.model<IUserSubmission>('UserSubmission', userSubmissionSchema);