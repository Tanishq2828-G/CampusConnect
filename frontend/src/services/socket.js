import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io('/', {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
  }
  return socket;
}

export function authenticateSocket(userId, role) {
  const s = getSocket();
  if (userId) {
    s.emit('auth:join', { userId, role });
  }
}

export default getSocket;
