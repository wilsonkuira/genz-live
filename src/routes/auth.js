import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();

const signToken = (user) => {
  const payload = { sub: user._id.toString(), email: user.email, isStreamer: user.isStreamer };
  return jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
};

router.post('/register', async (req, res) => {
  try {
    const { email, password, displayName, country } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ error: 'email already in use' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, passwordHash, displayName: displayName || email.split('@')[0], country });
    const token = signToken(user);
    res.json({ token, user: { _id: user._id, email: user.email, displayName: user.displayName } });
  } catch (e) {
    res.status(500).json({ error: 'registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });
    if (user.isBanned) return res.status(403).json({ error: 'user banned' });
    const token = signToken(user);
    res.json({ token, user: { _id: user._id, email: user.email, displayName: user.displayName } });
  } catch (e) {
    res.status(500).json({ error: 'login failed' });
  }
});

export default router;



