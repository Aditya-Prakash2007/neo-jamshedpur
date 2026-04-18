import mongoose, { Document, Schema } from 'mongoose';

export interface IRoleRequest extends Document {
  user: mongoose.Types.ObjectId;
  requestedRole: 'employer' | 'publisher';
  message: string;
  files: string; // URLs to resume/work
  status: 'pending' | 'approved' | 'rejected';
  resolvedAt?: Date;
  resolvedBy?: mongoose.Types.ObjectId;
}

const roleRequestSchema = new Schema<IRoleRequest>({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  requestedRole: {
    type: String,
    required: true,
    enum: ['employer', 'publisher']
  },
  message: {
    type: String,
    required: true,
    maxLength: 1000
  },
  files: {
    type: String,
    required: true // Storing multi-file Base64 or URLs
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  resolvedAt: {
    type: Date,
    default: null
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

roleRequestSchema.index({ status: 1 });
roleRequestSchema.index({ user: 1 });

export default mongoose.models.RoleRequest || mongoose.model<IRoleRequest>('RoleRequest', roleRequestSchema);
