import jwt from 'jsonwebtoken';

export function authSocketMiddleware(socket, next) {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers['authorization']?.replace('Bearer ', '') || '';
    if (!token) return next(); // allow anonymous viewers
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    socket.user = payload;
    next();
  } catch (e) {
    // allow connection but without user context
    next();
  }
}





