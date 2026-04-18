import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash?: string | null;
  googleId?: string | null;
  provider: 'credentials' | 'google';
  role: 'citizen' | 'employer' | 'publisher' | 'admin';
  reputationScore: number;
  sector: string;
  avatarUrl?: string | null;
  isActive: boolean;
  lastLoginAt?: Date;
  emailVerified: boolean;
  phoneNumber?: string;
  bio: string;
  deletedAt?: Date;
  reputationTier: string;
  isOnboarded: boolean;
}

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxLength: 100
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    default: null
  },
  googleId: {
    type: String,
    default: null,
    sparse: true
  },
  provider: {
    type: String,
    enum: ['credentials', 'google'],
    default: 'credentials'
  },
  role: {
    type: String,
    required: true,
    enum: ['citizen', 'employer', 'publisher', 'admin'],
    default: 'citizen'
  },
  reputationScore: {
    type: Number,
    default: 0,
    min: 0
  },
  sector: {
    type: String,
    default: 'general'
  },
  avatarUrl: {
    type: String,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLoginAt: {
    type: Date,
    default: null
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  phoneNumber: {
    type: String,
    default: null,
    trim: true,
    unique: true,
    sparse: true
  },
  bio: {
    type: String,
    maxLength: 500,
    default: ''
  },
  deletedAt: {
    type: Date,
    default: null
  },
  isOnboarded: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes

userSchema.index({ role: 1 });
userSchema.index({ sector: 1 });
userSchema.index({ reputationScore: -1 });
userSchema.index({ isActive: 1 });

// Virtual for reputation tier
userSchema.virtual('reputationTier').get(function() {
  if (this.reputationScore >= 1000) return 'verified_provider';
  if (this.reputationScore >= 500) return 'gold';
  if (this.reputationScore >= 200) return 'silver';
  if (this.reputationScore >= 50) return 'bronze';
  return 'newcomer';
});

// Ensure virtual fields are serialized
userSchema.set('toJSON', { virtuals: true });

export default mongoose.models.User || mongoose.model<IUser>('User', userSchema);