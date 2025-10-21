import mongoose from 'mongoose';

const giftSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    iconUrl: { type: String, default: '' },
    priceUSD: { type: Number, required: true },
    animationRef: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Gift', giftSchema);





