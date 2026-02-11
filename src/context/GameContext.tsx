import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

// Duplicate types for now to avoid build complexity
export interface Player {
  id: string;
  name: string;
  avatar: string;
  role: 'innocent' | 'imposter';
  alive: boolean;
  votes: string[];
  suspicion: number;
  isHost: boolean;
}

export interface GameState {
  roomId: string;
  secretWord: string;
  players: Player[];
  currentTurn: string;
  phase: 'lobby' | 'clues' | 'voting' | 'results';
  clues: { playerId: string; clue: string }[];
  timer: number;
  winner: 'innocents' | 'imposters' | null;
}

interface GameContextType {
  socket: Socket | null;
  gameState: GameState | null;
  isConnected: boolean;
  createRoom: (name: string) => void;
  joinRoom: (roomId: string, name: string) => void;
  startGame: () => void;
  submitClue: (clue: string) => void;
  submitVote: (suspectId: string) => void;
  endVoting: () => void;
  playerId: string;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to backend
    // In dev, vite proxy handles /socket.io -> localhost:3001
    // In prod, it should point to the server URL
    const newSocket = io('/', {
      path: '/socket.io',
      autoConnect: true,
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to socket');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from socket');
    });

    newSocket.on('room-created', (game: GameState) => {
      setGameState(game);
    });

    newSocket.on('player-joined', (game: GameState) => {
        // Legacy event?
        setGameState(game);
    });

    newSocket.on('game-update', (game: GameState) => {
      setGameState(game);
    });

    newSocket.on('error', (msg: string) => {
      alert(msg);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const createRoom = (name: string) => {
    socket?.emit('create-room', name);
  };

  const joinRoom = (roomId: string, name: string) => {
    socket?.emit('join-room', { roomId, name });
  };

  const startGame = () => {
    if (gameState?.roomId) {
      socket?.emit('start-game', gameState.roomId);
    }
  };

  const submitClue = (clue: string) => {
     if (gameState?.roomId) {
      socket?.emit('submit-clue', { roomId: gameState.roomId, clue });
    }
  };

  const submitVote = (suspectId: string) => {
      if (gameState?.roomId) {
          socket?.emit('submit-vote', { roomId: gameState.roomId, suspectId });
      }
  };
  
  const endVoting = () => {
       if (gameState?.roomId) {
          socket?.emit('end-voting', gameState.roomId);
      }
  };

  return (
    <GameContext.Provider value={{ 
      socket, 
      gameState, 
      isConnected, 
      createRoom, 
      joinRoom, 
      startGame,
      submitClue,
      submitVote,
      endVoting,
      playerId: socket?.id || ''
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
