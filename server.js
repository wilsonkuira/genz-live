import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { AccessToken } from 'livekit-server-sdk';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

app.post('/api/streams/:roomId/token', (req, res) => {
  const { roomId } = req.params;
  const { identity } = req.body;

  if (!identity) return res.status(400).json({ error: 'Identity is required' });

  const token = new AccessToken(
    process.env.LIVEKIT_API_KEY,
    process.env.LIVEKIT_API_SECRET,
    { identity }
  );

  // Define the video grant manually
  const videoGrant = {
    room: roomId,
    roomJoin: true,
  };

  token.addGrant(videoGrant);

  res.json({ token: token.toJwt(), url: process.env.LIVEKIT_URL });
});

app.listen(process.env.PORT || 3000, () => {
  console.log(`Token server running on port ${process.env.PORT}`);
});
