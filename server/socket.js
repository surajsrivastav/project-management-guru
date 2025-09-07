const socketIo = require('socket.io');

let io;

const setupSocketIO = (server) => {
  io = socketIo(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('📡 Client connected:', socket.id);

    socket.on('join-room', (room) => {
      socket.join(room);
      console.log(`Client ${socket.id} joined room: ${room}`);
    });

    socket.on('leave-room', (room) => {
      socket.leave(room);
      console.log(`Client ${socket.id} left room: ${room}`);
    });

    socket.on('disconnect', () => {
      console.log('📡 Client disconnected:', socket.id);
    });
  });

  return io;
};

const emitUpdate = (event, data, room = null) => {
  if (io) {
    if (room) {
      io.to(room).emit(event, data);
    } else {
      io.emit(event, data);
    }
  }
};

const emitApplicationUpdate = (applicationId, data) => {
  emitUpdate('application-updated', { applicationId, data }, `app-${applicationId}`);
};

const emitDashboardUpdate = (data) => {
  emitUpdate('dashboard-updated', data, 'dashboard');
};

const emitTeamUpdate = (teamId, data) => {
  emitUpdate('team-updated', { teamId, data }, `team-${teamId}`);
};

module.exports = {
  setupSocketIO,
  emitUpdate,
  emitApplicationUpdate,
  emitDashboardUpdate,
  emitTeamUpdate
};