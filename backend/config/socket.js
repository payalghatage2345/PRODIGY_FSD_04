const onlineUsers = new Map(); // userId -> socketId

const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // User comes online
    socket.on('user:online', (userId) => {
      onlineUsers.set(userId, socket.id);
      socket.userId = userId;
      io.emit('users:online', Array.from(onlineUsers.keys()));
      console.log(`👤 User online: ${userId}`);
    });

    // Join a chat room
    socket.on('chat:join', (chatId) => {
      socket.join(chatId);
    });

    // Leave a chat room
    socket.on('chat:leave', (chatId) => {
      socket.leave(chatId);
    });

    // Send message
    socket.on('message:send', (data) => {
      const { chatId, message } = data;
      socket.to(chatId).emit('message:receive', message);
    });

    // Typing indicator
    socket.on('typing:start', (data) => {
      const { chatId, userId } = data;
      socket.to(chatId).emit('typing:start', { userId, chatId });
    });

    socket.on('typing:stop', (data) => {
      const { chatId, userId } = data;
      socket.to(chatId).emit('typing:stop', { userId, chatId });
    });

    // Mark messages as read
    socket.on('messages:read', (data) => {
      const { chatId, userId } = data;
      socket.to(chatId).emit('messages:read', { chatId, userId });
    });

    // Disconnect
    socket.on('disconnect', () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit('users:online', Array.from(onlineUsers.keys()));
        console.log(`👋 User offline: ${socket.userId}`);
      }
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

const getOnlineUsers = () => Array.from(onlineUsers.keys());
const getSocketId = (userId) => onlineUsers.get(userId);

module.exports = { initSocket, getOnlineUsers, getSocketId };
