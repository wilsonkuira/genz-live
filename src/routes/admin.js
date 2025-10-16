import express from 'express';
import jwt from 'jsonwebtoken';
import Stream from '../models/Stream.js';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

const router = express.Router();

const adminOnly = (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    if (payload.email !== (process.env.ADMIN_EMAIL || '')) return res.status(403).json({ error: 'forbidden' });
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: 'unauthorized' });
  }
};

router.get('/overview', adminOnly, async (req, res) => {
  const liveCount = await Stream.countDocuments({ isLive: true });
  const users = await User.countDocuments({});
  const trx24h = await Transaction.countDocuments({ createdAt: { $gte: new Date(Date.now() - 24 * 3600 * 1000) } });
  res.json({ liveCount, users, trx24h });
});

router.get('/transactions', adminOnly, async (req, res) => {
  const trx = await Transaction.find({}).sort({ createdAt: -1 }).limit(500).lean();
  if ((req.query.format || '').toLowerCase() === 'csv') {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="transactions.csv"');
    const header = ['_id','userId','streamId','giftId','provider','grossAmount','currency','platformFee','streamerAmount','status','createdAt'];
    const rows = [header.join(',')].concat(
      trx.map(t => header.map(k => (t[k] !== undefined && t[k] !== null ? String(t[k]).replace(/,/g,';') : '')).join(','))
    );
    return res.send(rows.join('\n'));
  }
  res.json(trx);
});

router.post('/users/:id/ban', adminOnly, async (req, res) => {
  await User.updateOne({ _id: req.params.id }, { isBanned: true });
  res.json({ ok: true });
});

router.post('/streams/:id/end', adminOnly, async (req, res) => {
  const s = await Stream.findById(req.params.id);
  if (!s) return res.status(404).json({ error: 'not found' });
  s.isLive = false;
  s.endedAt = new Date();
  await s.save();
  res.json(s);
});

export default router;

