import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*", // Allow all for dev
    methods: ["GET", "POST"]
  }
});

import { createGame, joinGame, startGame, handleClue, handleVote, endVoting, removePlayer } from './gameStore';

io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  socket.on('create-room', (name: string) => {
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const game = createGame(roomId, socket.id, name);
    socket.join(roomId);
    socket.emit('room-created', game);
    console.log(`Room ${roomId} created by ${name}`);
  });

  socket.on('join-room', ({ roomId, name }: { roomId: string, name: string }) => {
    const game = joinGame(roomId.toUpperCase(), socket.id, name);
    if (game) {
      socket.join(game.roomId);
      io.to(game.roomId).emit('game-update', game);
      console.log(`${name} joined room ${roomId}`);
    } else {
      socket.emit('error', 'Room not found or game already started');
    }
  });

  socket.on('start-game', (roomId: string) => {
    const game = startGame(roomId);
    if (game) {
      io.to(roomId).emit('game-update', game);
    }
  });

  socket.on('submit-clue', ({ roomId, clue }: { roomId: string, clue: string }) => {
    const game = handleClue(roomId, socket.id, clue);
    if (game) {
      io.to(roomId).emit('game-update', game);
    }
  });

  socket.on('submit-vote', ({ roomId, suspectId }: { roomId: string, suspectId: string }) => {
    const game = handleVote(roomId, socket.id, suspectId);
    if (game) {
      io.to(roomId).emit('game-update', game);
    }
  });
  
  socket.on('end-voting', (roomId: string) => {
      // Host triggers this, or timer?
      // For now let's say host can trigger, or we add self-managed timer here?
      // Realtime timer is better managed by server interval, but for simplicity:
      // Client timer ends -> Host emits 'end-voting'.
      const game = endVoting(roomId);
      if (game) {
          io.to(roomId).emit('game-update', game);
      }
  });

  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);
    const result = removePlayer(socket.id);
    if (result && result.game) {
        io.to(result.roomId).emit('game-update', result.game);
    }
  });
});

const PORT = 3001;
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
