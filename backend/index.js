require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const requestRoutes = require('./routes/requests');
const chatRoutes = require('./routes/chat');
const callRoutes = require('./routes/calls');
const { saveMessage } = require('./controllers/chatController');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/calls', callRoutes);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// User to Socket mapping
const userSockets = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Register user ID to socket ID
  socket.on('register_user', (userId) => {
    userSockets.set(userId, socket.id);
    console.log(`User ${userId} registered with socket ${socket.id}`);
  });

  // Join a specific chat room
  socket.on('join_room', (chatId) => {
    socket.join(chatId);
    console.log(`Socket ${socket.id} joined room ${chatId}`);
  });

  // Handle sending a message
  socket.on('send_message', async ({ chatId, senderId, content }) => {
    try {
      const message = await saveMessage(chatId, senderId, content);
      // Broadcast to all users in the room
      io.to(chatId).emit('receive_message', message);
    } catch (err) {
      console.error('Socket message error:', err);
    }
  });

  // Call Signaling
  socket.on('initiate_call', ({ to, callerId, callerName, type }) => {
    const receiverSocketId = userSockets.get(to);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('incoming_call', {
        from: callerId,
        fromName: callerName,
        type // 'video' | 'voice'
      });
    }
  });

  socket.on('call_response', ({ to, accepted, peerId }) => {
    const callerSocketId = userSockets.get(to);
    if (callerSocketId) {
      io.to(callerSocketId).emit('call_answered', { accepted, peerId });
    }
  });

  socket.on('disconnect', () => {
    // Cleanup user mapping
    for (const [userId, socketId] of userSockets.entries()) {
      if (socketId === socket.id) {
        userSockets.delete(userId);
        console.log(`User ${userId} disconnected`);
        break;
      }
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
