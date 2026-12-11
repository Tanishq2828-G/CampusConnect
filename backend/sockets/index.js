import { Server } from 'socket.io';

let ioInstance = null;

export function initSocketIO(httpServer, allowedOrigin) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigin || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('auth:join', ({ userId, role }) => {
      if (userId) {
        socket.join(`user:${userId}`);
      }
      if (role) {
        socket.join(`role:${role}`);
      }
    });

    socket.on('match:subscribe', (matchId) => {
      if (matchId) socket.join(`match:${matchId}`);
    });

    socket.on('match:unsubscribe', (matchId) => {
      if (matchId) socket.leave(`match:${matchId}`);
    });
  });

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

export function emitScoreUpdate(matchData) {
  if (!ioInstance) return;
  ioInstance.emit('score:updated', matchData);
  if (matchData?.id) {
    ioInstance.to(`match:${matchData.id}`).emit('score:updated', matchData);
  }
}

export function emitMatchStatusChanged(matchData) {
  if (!ioInstance) return;
  ioInstance.emit('match:status_changed', matchData);
}

export function emitNotificationToUser(userId, notification) {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId}`).emit('notification:new', notification);
}

export function emitAnnouncement(announcement) {
  if (!ioInstance) return;
  ioInstance.emit('announcement:new', announcement);
}
