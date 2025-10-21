import { AccessToken } from 'livekit-server-sdk';

export function issueLivekitToken({ apiKey, apiSecret, roomName, identity, name }) {
  const at = new AccessToken(apiKey, apiSecret, { identity, name });
  at.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true });
  return at.toJwt();
}





