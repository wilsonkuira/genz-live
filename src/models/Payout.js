import mongoose from 'mongoose';

const payoutSchema = new mongoose.Schema(
  {
    streamerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    requestedAt: { type: Date, default: Date.now },
    processedAt: { type: Date },
    status: { type: String, enum: ['requested', 'processed', 'rejected'], default: 'requested' }
  },
  { timestamps: true }
);

export default mongoose.model('Payout', payoutSchema);





