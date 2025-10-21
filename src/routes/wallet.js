import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Payout from '../models/Payout.js';

const router = express.Router();

const auth = async (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    next();
  } catch {
    res.status(401).json({ error: 'unauthorized' });
  }
};

router.get('/users/:id/wallet', auth, async (req, res) => {
  if (req.user.sub !== req.params.id && req.user.email !== (process.env.ADMIN_EMAIL || '')) {
    return res.status(403).json({ error: 'forbidden' });
  }
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: 'not found' });
  res.json({ balance: user.balance });
});

router.get('/transactions', auth, async (req, res) => {
  const { userId, streamId } = req.query;
  const filter = {};
  if (userId) filter.userId = userId;
  if (streamId) filter.streamId = streamId;
  const trx = await Transaction.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json(trx);
});

router.post('/payouts/request', auth, async (req, res) => {
  const { amount } = req.body;
  const user = await User.findById(req.user.sub);
  if (!user || !user.isStreamer) return res.status(400).json({ error: 'not streamer' });
  if (amount <= 0 || amount > user.balance) return res.status(400).json({ error: 'invalid amount' });
  const payout = await Payout.create({ streamerId: user._id, amount, status: 'requested' });
  res.json(payout);
});

export default router;





