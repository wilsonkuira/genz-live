import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

const router = express.Router();

const auth = (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    next();
  } catch {
    res.status(401).json({ error: 'unauthorized' });
  }
};

const COMMISSION = () => Number(process.env.PLATFORM_COMMISSION || 0.3);

// Simplified demo endpoints that simulate providers in sandbox
router.post('/paypal/create', auth, async (req, res) => {
  const { amount, currency = 'USD' } = req.body;
  const gross = Number(amount);
  if (!gross || gross <= 0) return res.status(400).json({ error: 'invalid amount' });
  const fee = Math.round(gross * COMMISSION() * 100) / 100;
  const streamerAmount = Math.round((gross - fee) * 100) / 100;
  const trx = await Transaction.create({ userId: req.user.sub, provider: 'paypal', grossAmount: gross, currency, platformFee: fee, streamerAmount, status: 'completed' });
  await User.updateOne({ _id: req.user.sub }, { $inc: { balance: gross - fee } });
  res.json({ id: trx._id, status: 'COMPLETED', fee, net: streamerAmount });
});

router.post('/paypal/webhook', async (req, res) => {
  // For real integration, validate signature
  res.json({ ok: true });
});

router.post('/mpesa/initiate', auth, async (req, res) => {
  const { amount } = req.body;
  const gross = Number(amount);
  if (!gross || gross <= 0) return res.status(400).json({ error: 'invalid amount' });
  const fee = Math.round(gross * COMMISSION() * 100) / 100;
  const streamerAmount = Math.round((gross - fee) * 100) / 100;
  const trx = await Transaction.create({ userId: req.user.sub, provider: 'mpesa', grossAmount: gross, currency: 'KES', platformFee: fee, streamerAmount, status: 'completed' });
  await User.updateOne({ _id: req.user.sub }, { $inc: { balance: gross - fee } });
  res.json({ id: trx._id, status: 'COMPLETED', fee, net: streamerAmount });
});

router.post('/mpesa/callback', async (req, res) => {
  res.json({ ok: true });
});

export default router;





