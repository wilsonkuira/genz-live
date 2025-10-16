import express from 'express';
import * as LivekitServer from 'livekit-server-sdk';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_WS_URL } = process.env;

    if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET || !LIVEKIT_WS_URL) {
      return res.status(400).json({ error: 'Missing LiveKit environment variables' });
    }

    const at = new LivekitServer.AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity: 'test_user_' + Math.floor(Math.random() * 10000),
      ttl: '5m',
    });
    at.addGrant({ roomJoin: true, room: 'test-room' });

    const token = await at.toJwt();

    res.json({
      ok: true,
      wsUrl: LIVEKIT_WS_URL,
      testRoom: 'test-room',
      token,
    });
  } catch (err) {
    console.error('LiveKit test error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
