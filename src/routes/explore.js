import express from 'express';
import Stream from '../models/Stream.js';

const router = express.Router();

router.get('/nearby', async (req, res) => {
  const { lat, lng, radius } = req.query;
  const r = parseFloat(radius || '50'); // km
  if (!lat || !lng) return res.status(400).json({ error: 'lat,lng required' });
  const streams = await Stream.find({
    isLive: true,
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
        $maxDistance: r * 1000
      }
    }
  }).limit(100);
  res.json(streams);
});

router.get('/trending', async (req, res) => {
  const streams = await Stream.find({ isLive: true }).sort({ viewerCount: -1, startedAt: -1 }).limit(50);
  res.json(streams);
});

router.get('/country/:country', async (req, res) => {
  const streams = await Stream.find({ isLive: true, country: req.params.country }).sort({ startedAt: -1 }).limit(100);
  res.json(streams);
});

export default router;





