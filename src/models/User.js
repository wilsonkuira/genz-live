import mongoose from 'mongoose';

const pointSchema = new mongoose.Schema({
  type: { type: String, enum: ['Point'], required: true, default: 'Point' },
  coordinates: { type: [Number], required: true, default: [0, 0] } // [lng, lat]
});

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    displayName: { type: String, default: '' },
    avatarUrl: { type: String, default: '' },
    bio: { type: String, default: '' },
    country: { type: String, default: '' },
    location: { type: pointSchema, index: '2dsphere', default: { type: 'Point', coordinates: [0, 0] } },
    balance: { type: Number, default: 0 },
    isBanned: { type: Boolean, default: false },
    isStreamer: { type: Boolean, default: false },
    resetPasswordTokenHash: { type: String },
    resetPasswordExpiresAt: { type: Date }
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

export default mongoose.model('User', userSchema);




