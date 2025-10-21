import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    streamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Stream' },
    giftId: { type: mongoose.Schema.Types.ObjectId, ref: 'Gift' },
    provider: { type: String, enum: ['paypal', 'mpesa'], required: true },
    grossAmount: { type: Number, required: true },
    currency: { type: String, enum: ['USD', 'KES'], required: true },
    platformFee: { type: Number, required: true },
    streamerAmount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' }
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

export default mongoose.model('Transaction', transactionSchema);





