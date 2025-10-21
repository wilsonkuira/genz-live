import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Gift from '../models/Gift.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/genz_live';

async function run() {
  await mongoose.connect(MONGO_URI, { dbName: process.env.MONGO_DB || 'genz_live' });
  console.log('Connected');

  const passwordHash = await bcrypt.hash('password123', 10);
  await User.deleteMany({});
  await Gift.deleteMany({});

  await User.create([
    { email: 'wilsonwaigwa@gmail.com', passwordHash, displayName: 'Admin', country: 'KE', isStreamer: true },
    { email: 'viewer@example.com', passwordHash, displayName: 'Viewer', country: 'US' }
  ]);

  await Gift.create([
    { name: 'Heart', priceUSD: 0.5, iconUrl: '/assets/gifts/heart.png', animationRef: 'heart' },
    { name: 'Fire', priceUSD: 1, iconUrl: '/assets/gifts/fire.png', animationRef: 'fire' },
    { name: 'Diamond', priceUSD: 5, iconUrl: '/assets/gifts/diamond.png', animationRef: 'diamond' }
  ]);

  console.log('Seeded');
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});





