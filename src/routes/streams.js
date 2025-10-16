import express from 'express';
import jwt from 'jsonwebtoken';
import Stream from '../models/Stream.js';
import User from '../models/User.js';
import { issueLivekitToken } from '../services/livekit.js';

const router = express.Router();

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '');
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'unauthorized' });
  }
};

router.post('/start', auth, async (req, res) => {
  try {
    const { title, category, thumbnailUrl, location, country } = req.body;
    const hostId = req.user.sub;
    const stream = await Stream.create({
      hostId,
      title,
      category,
      isLive: true,
      viewerCount: 0,
      thumbnailUrl: thumbnailUrl || '',
      location: location || { type: 'Point', coordinates: [0, 0] },
      country: country || ''
    });
    await User.updateOne({ _id: hostId }, { isStreamer: true });
    res.json(stream);
  } catch (e) {
    res.status(500).json({ error: 'failed to start stream' });
  }
});

router.patch('/:id/end', auth, async (req, res) => {
  try {
    const id = req.params.id;
    const stream = await Stream.findById(id);
    if (!stream) return res.status(404).json({ error: 'not found' });
    const isAdmin = (req.user.email === (process.env.ADMIN_EMAIL || ''));
    if (stream.hostId.toString() !== req.user.sub && !isAdmin) return res.status(403).json({ error: 'forbidden' });
    stream.isLive = false;
    stream.endedAt = new Date();
    await stream.save();
    res.json(stream);
  } catch (e) {
    res.status(500).json({ error: 'failed to end stream' });
  }
});

router.get('/', async (req, res) => {
  const { q, live, category, hostId } = req.query;
  const filter = {};
  if (live !== undefined) filter.isLive = live === 'true';
  if (category) filter.category = category;
  if (hostId) filter.hostId = hostId;
  if (q) filter.title = { $regex: q, $options: 'i' };
  const streams = await Stream.find(filter).sort({ startedAt: -1 }).limit(100);
  res.json(streams);
});

router.get('/:id', async (req, res) => {
  const stream = await Stream.findById(req.params.id);
  if (!stream) return res.status(404).json({ error: 'not found' });
  res.json(stream);
});

router.post('/:id/token', auth, async (req, res) => {
  try {
    const stream = await Stream.findById(req.params.id);
    if (!stream || !stream.isLive) return res.status(404).json({ error: 'not live' });
    const identity = req.user.sub;
    const name = req.user.email || 'user';
    const roomName = `stream_${stream._id}`;
    const token = issueLivekitToken({
      apiKey: process.env.LIVEKIT_API_KEY,
      apiSecret: process.env.LIVEKIT_API_SECRET,
      roomName,
      identity,
      name
    });
    res.json({ token, roomName, url: process.env.LIVEKIT_WS_URL });
  } catch (e) {
    res.status(500).json({ error: 'token issuance failed' });
  }
});

export default router;

