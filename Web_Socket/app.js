const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// A simple object to store users and their socket IDs
const users = {};

io.on('connection', (socket) => {
  console.log(`✅ User connected: ${socket.id}`);

  // 1. Listen for a new user joining with a username
  socket.on('add user', (username) => {
    socket.username = username;
    users[username] = socket.id;
    console.log(`User '${username}' registered.`);
    // Broadcast the updated user list to everyone
    io.emit('update users', Object.keys(users));
  });

  // 2. Listen for a private message
  socket.on('private message', (data) => {
    const recipientSocketId = users[data.recipient];
    if (recipientSocketId) {
      // Send the message to the recipient
      io.to(recipientSocketId).emit('private message', data);
    }
  });

  // 3. When a user disconnects, remove them and update the user list
  socket.on('disconnect', () => {
    // Find the username associated with the disconnected socket
    const username = Object.keys(users).find(key => users[key] === socket.id);
    if (username) {
      delete users[username];
      // Broadcast the updated user list to everyone left
      io.emit('update users', Object.keys(users));
      console.log(`❌ User '${username}' disconnected.`);
    }
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});