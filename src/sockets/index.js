const rooms = new Map(); // roomId -> { users:Set(userId), viewerCount:number }

export default function registerSockets(io) {
  io.on('connection', (socket) => {
    socket.on('join-room', ({ roomId, userId }) => {
      socket.join(roomId);
      if (!rooms.has(roomId)) rooms.set(roomId, { users: new Set(), viewerCount: 0 });
      const room = rooms.get(roomId);
      room.users.add(userId);
      room.viewerCount = room.users.size;
      io.to(roomId).emit('viewer-count', room.viewerCount);
    });

    socket.on('leave-room', ({ roomId, userId }) => {
      socket.leave(roomId);
      const room = rooms.get(roomId);
      if (room) {
        room.users.delete(userId);
        room.viewerCount = room.users.size;
        io.to(roomId).emit('viewer-count', room.viewerCount);
      }
    });

    socket.on('signal', (payload) => {
      // forward signaling to target peer(s)
      const { to } = payload;
      if (to) io.to(to).emit('signal', payload);
      else if (payload.roomId) socket.to(payload.roomId).emit('signal', payload);
    });

    socket.on('chat-message', ({ roomId, userId, text }) => {
      io.to(roomId).emit('chat-message', { userId, text, at: Date.now() });
    });

    socket.on('gift-sent', ({ roomId, fromUserId, giftId }) => {
      io.to(roomId).emit('gift-received', { fromUserId, giftId, at: Date.now() });
    });

    socket.on('disconnect', () => {
      // best-effort viewer counts handled by leave-room
    });
  });
}





