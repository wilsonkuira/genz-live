import mongoose from 'mongoose';

const pointSchema = new mongoose.Schema({
  type: { type: String, enum: ['Point'], required: true, default: 'Point' },
  coordinates: { type: [Number], required: true, default: [0, 0] }
});

const streamSchema = new mongoose.Schema(
  {
    hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    category: { type: String, default: '' },
    isLive: { type: Boolean, default: true },
    viewerCount: { type: Number, default: 0 },
    thumbnailUrl: { type: String, default: '' },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
    location: { type: pointSchema, index: '2dsphere', default: { type: 'Point', coordinates: [0, 0] } },
    country: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Stream', streamSchema);




