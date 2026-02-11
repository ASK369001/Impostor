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
  currentTurn: string; // playerId
  phase: 'lobby' | 'clues' | 'voting' | 'results';
  clues: { playerId: string; clue: string }[];
  timer: number;
  winner: 'innocents' | 'imposters' | null;
}

export const SECRET_WORDS = [
  "pineapple", "spaceship", "volcano", "penguin", "robot", 
  "pizza", "rainbow", "ninja", "dragon", "computer",
  "zombie", "unicorn", "cactus", "tornado", "magnet",
  "vampire", "telescope", "mosquito", "dynamite", "chainsaw"
];

const games: Record<string, GameState> = {};

export const createGame = (roomId: string, hostId: string, hostName: string): GameState => {
  games[roomId] = {
    roomId,
    secretWord: '',
    players: [{
      id: hostId,
      name: hostName,
      avatar: generateAvatar(),
      role: 'innocent',
      alive: true,
      votes: [],
      suspicion: 0,
      isHost: true
    }],
    currentTurn: '',
    phase: 'lobby',
    clues: [],
    timer: 0,
    winner: null
  };
  return games[roomId];
};

export const getGame = (roomId: string) => games[roomId];

export const joinGame = (roomId: string, playerId: string, name: string): GameState | null => {
  const game = games[roomId];
  if (!game) return null;
  if (game.phase !== 'lobby') return null; // Can't join mid-game

  game.players.push({
    id: playerId,
    name,
    avatar: generateAvatar(),
    role: 'innocent',
    alive: true,
    votes: [],
    suspicion: 0,
    isHost: false
  });
  return game;
};

export const startGame = (roomId: string): GameState | null => {
  const game = games[roomId];
  if (!game) return null;

  // 1. Assign Roles
  const playerCount = game.players.length;
  const imposterCount = Math.max(1, Math.floor(playerCount * 0.3));
  const shuffledPlayers = [...game.players].sort(() => 0.5 - Math.random());
  
  // Reset previous state
  game.players.forEach(p => {
    p.role = 'innocent';
    p.alive = true;
    p.votes = [];
    p.suspicion = 0;
  });

  // Set imposters
  for (let i = 0; i < imposterCount; i++) {
    const playerToUpdate = game.players.find(p => p.id === shuffledPlayers[i].id);
    if (playerToUpdate) playerToUpdate.role = 'imposter';
  }

  // 2. Select Word
  game.secretWord = SECRET_WORDS[Math.floor(Math.random() * SECRET_WORDS.length)];

  // 3. Set Phase & Turn
  game.phase = 'clues';
  game.currentTurn = game.players[0].id;
  game.clues = [];
  game.timer = 15;
  game.winner = null;

  return game;
};

export const handleClue = (roomId: string, playerId: string, clue: string): GameState | null => {
  const game = games[roomId];
  if (!game) return null;
  
  if (game.currentTurn !== playerId) return null;

  game.clues.push({ playerId, clue });
  
  // Next turn
  const currentIndex = game.players.findIndex(p => p.id === playerId);
  const nextIndex = (currentIndex + 1) % game.players.length;
  
  if (nextIndex === 0) {
    // Full round complete, move to voting
    game.phase = 'voting';
    game.currentTurn = '';
    game.timer = 30; // 30s to vote
  } else {
    game.currentTurn = game.players[nextIndex].id;
    game.timer = 15;
  }
  
  return game;
};

export const handleVote = (roomId: string, voterId: string, suspectId: string): GameState | null => {
  const game = games[roomId];
  if (!game || game.phase !== 'voting') return null;

  const suspect = game.players.find(p => p.id === suspectId);
  if (suspect) {
    // Toggle vote? Or single vote? Let's say single vote per person for now.
    // Ideally we track who voted for whom to prevent double voting.
    // Simplified: Just add to suspect's vote count for now, logic to be refined.
    suspect.votes.push(voterId);
    suspect.suspicion += 10;
  }
  return game;
};

export const endVoting = (roomId: string): GameState | null => {
  const game = games[roomId];
  if (!game) return null;

  // Calculate elimination
  const playersWithVotes = game.players.filter(p => p.votes.length > 0);
  if (playersWithVotes.length > 0) {
    playersWithVotes.sort((a, b) => b.votes.length - a.votes.length);
    const mostVoted = playersWithVotes[0];
    const maxVotes = mostVoted.votes.length;
    
    // Check for ties or majority? Simplified: Eliminate max votes
    const eliminatable = game.players.filter(p => p.votes.length === maxVotes);
    
    eliminatable.forEach(p => {
        p.alive = false;
    });
  }

  // Check Win Condition
  const aliveImposters = game.players.filter(p => p.role === 'imposter' && p.alive).length;
  const aliveInnocents = game.players.filter(p => p.role === 'innocent' && p.alive).length;

  if (aliveImposters === 0) {
    game.winner = 'innocents';
    game.phase = 'results';
  } else if (aliveImposters >= aliveInnocents) {
    game.winner = 'imposters';
    game.phase = 'results';
  } else {
    // Continue game
    game.phase = 'clues';
    game.currentTurn = game.players.find(p => p.alive)?.id || '';
    game.clues = []; // Reset clues for next round?? Or keep history?
    // Usually clues accumulate or reset. Let's keep specific round clues or clear them?
    // Imposter games often have rounds. Let's clear clues for new round.
    game.clues = []; 
    game.players.forEach(p => { p.votes = []; }); // Reset votes
    game.timer = 15;
  }
  
  return game;
};

export const removePlayer = (socketId: string) => {
    // Find room and remove player
    for (const roomId in games) {
        const game = games[roomId];
        const idx = game.players.findIndex(p => p.id === socketId);
        if (idx !== -1) {
            game.players.splice(idx, 1);
            // If host left, assign new host
            if (game.players.length > 0 && !game.players.some(p => p.isHost)) {
                game.players[0].isHost = true;
            } else if (game.players.length === 0) {
                delete games[roomId];
            }
            return { roomId, game: games[roomId] };
        }
    }
    return null;
}

const AVATARS = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸'];
function generateAvatar() {
  return AVATARS[Math.floor(Math.random() * AVATARS.length)];
}
