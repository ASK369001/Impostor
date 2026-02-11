# 🤫 Imposter Game

A funky, neon-soaked social deduction game built with React, Socket.io, and Tailwind CSS.

## 🎮 How to Play
1. **Create a Room**: Enter your name and start a new game lobby.
2. **Invite Friends**: Share the 6-character Room Code.
3. **Start Game**: The host starts the game appropriately (70% Innocent, 30% Imposter).
4. **Given Clues**:
   - **Innocents**: You see the Secret Word. Give a 1-word clue to prove you know it.
   - **Imposters**: You see "?? ??? ??". Fake it! Give a vague clue.
5. **Vote**: After everyone gives a clue, vote for the most suspicious player.
6. **Win**: Innocents win if they eliminate the Imposter. Imposters win if they outnumber Innocents.

## 🛠️ Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS v4, Framer Motion
- **Backend**: Node.js, Express, Socket.io
- **State**: React Context + Socket.io Events

## 🚀 Setup & Run

### Prerequisites
- Node.js (v16+)
- npm

### Installation
```bash
# Install dependencies
npm install
```

### Running Locally
You need to run both the backend server and the frontend client.

1. **Start the Backend Server**:
   ```bash
   npm run server
   ```
   *Runs on http://localhost:3001*

2. **Start the Frontend Client**:
   ```bash
   npm run dev
   ```
   *Runs on http://localhost:5173* (proxies /socket.io to backend)

3. **Open Browser**:
   Go to the URL shown by Vite (usually `http://localhost:5173`).

## 📱 Mobile Support
The game is mobile-first! Open it on your phone for the best party game experience.

## credits
Built with ❤️ and ⚡ by Antigravity.
