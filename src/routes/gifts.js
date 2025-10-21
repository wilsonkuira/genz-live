import express from 'express';
import Gift from '../models/Gift.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const gifts = await Gift.find({}).sort({ priceUSD: 1 });
  res.json(gifts);
});

export default router;





