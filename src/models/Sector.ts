import mongoose, { Document, Schema } from 'mongoose';

export interface ISector extends Document {
  name: string;
  description: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  isActive: boolean;
}

const sectorSchema = new Schema<ISector>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxLength: 100,
    unique: true
  },
  description: {
    type: String,
    maxLength: 500,
    default: ''
  },
  coordinates: {
    lat: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },
    lng: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
sectorSchema.index({ name: 1 });
sectorSchema.index({ isActive: 1 });
sectorSchema.index({ 'coordinates.lat': 1, 'coordinates.lng': 1 });

export default mongoose.models.Sector || mongoose.model<ISector>('Sector', sectorSchema);