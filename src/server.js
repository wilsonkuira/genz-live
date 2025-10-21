// src/server.js
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import * as LivekitServer from 'livekit-server-sdk';

// ✅ Import all routes
import authRoutes from './routes/auth.js';
import streamRoutes from './routes/streams.js';
import exploreRoutes from './routes/explore.js';
import giftRoutes from './routes/gifts.js';
import paymentRoutes from './routes/payments.js';
import walletRoutes from './routes/wallet.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/uploads.js';
import notificationRoutes from './routes/notifications.js';
import legalRoutes from './routes/legal.js';

// ✅ Socket setup
import { authSocketMiddleware } from './sockets/middleware.js';
import registerSockets from './sockets/index.js';

// Resolve dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// 🛡️ Security & body parsers
app.use(helmet());
app.use(
  cors({
    origin: [
      'https://expo.dev',
      'exp://localhost',
      'http://localhost:8081',
      'http://10.0.2.2:8081',
      '*',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// 🧱 Rate limiter
const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 1000 });
app.use('/api', apiLimiter);

// 🖼️ Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 🧩 Register routes
app.use('/api/auth', authRoutes);
app.use('/api/streams', streamRoutes);
app.use('/api/streams', exploreRoutes);
app.use('/api/gifts', giftRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api', walletRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/legal', legalRoutes);

// ✅ Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    mongodb:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// ✅ LiveKit token generation endpoint
app.get('/api/streams/:id/token', async (req, res) => {
  try {
    const roomName = req.params.id;
    const identity =
      req.query.identity || `guest_${Math.floor(Math.random() * 10000)}`;

    if (
      !process.env.LIVEKIT_API_KEY ||
      !process.env.LIVEKIT_API_SECRET ||
      !process.env.LIVEKIT_WS_URL
    ) {
      return res
        .status(500)
        .json({ error: 'LiveKit environment variables missing' });
    }

    const at = new LivekitServer.AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      { identity }
    );

    at.addGrant({ roomJoin: true, room: roomName });
    const token = await at.toJwt();

    res.json({
      token,
      wsUrl: process.env.LIVEKIT_WS_URL,
      room: roomName,
      identity,
    });
  } catch (err) {
    console.error('❌ Token generation failed:', err);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

// 🔌 Server + Socket.IO setup
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

io.use(authSocketMiddleware);
registerSockets(io);

// 🚀 Start server + MongoDB connection
const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/genz_live';

mongoose
  .connect(MONGO_URI, { dbName: process.env.MONGO_DB || 'genz_live' })
  .then(() => {
    console.log('✅ MongoDB connected');
    server.listen(PORT, () =>
      console.log(`🚀 API running on port ${PORT}`)
    );
  })
  .catch((err) => {
    console.error('❌ Mongo connection error', err);
    process.exit(1);
  });

export default server;
