import { useGame } from '../context/GameContext';
import { Button } from '../components/ui/Button';
import { motion } from 'framer-motion';
import { Copy } from 'lucide-react';

export const LobbyPage = () => {
  const { gameState, startGame, playerId } = useGame();

  if (!gameState) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(gameState.roomId);
    alert('COPIED! 📋');
  };

  // Only host (first player?) defaults to host in server code I wrote?
  // I added isHost to Player interface in server logic.
  // Wait, I updated server/gameStore.ts to include isHost boolean.
  // But did I update the GameContext Player interface? Yes in step 77.
  
  const me = gameState.players.find(p => p.id === playerId);
  const isHost = me?.isHost;

  return (
    <div className="flex flex-col items-center min-h-screen p-4 pt-12 gap-8 max-w-4xl mx-auto w-full">
      <motion.div 
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="bg-neon-pink/10 border-2 border-neon-pink rounded-2xl px-8 py-4 flex flex-col items-center gap-2 cursor-pointer hover:bg-neon-pink/20 transition-all"
        onClick={handleCopy}
      >
        <div className="text-neon-pink font-funky text-xl">ROOM CODE</div>
        <div className="text-4xl font-black text-white tracking-[0.2em] flex items-center gap-4">
          {gameState.roomId}
          <Copy size={24} className="opacity-50" />
        </div>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
        {gameState.players.map((player) => (
          <motion.div 
            key={player.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gray-800 rounded-2xl p-4 flex flex-col items-center gap-2 border-2 border-gray-700 relative"
          >
             {player.isHost && (
                <div className="absolute top-2 right-2 text-yellow-400">👑</div>
             )}
             <div className="text-6xl">{player.avatar || '👽'}</div>
             <div className="font-bold text-xl truncate w-full text-center">{player.name}</div>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 flex flex-col items-center gap-4 w-full max-w-md">
        <div className="text-gray-400 font-funky animate-pulse">
          {gameState.players.length} PLAYERS WAITING...
        </div>
        
        {isHost ? (
            <Button 
                onClick={startGame} 
                className="w-full text-2xl shadow-[0_0_30px_rgba(0,255,0,0.5)] border-neon-green bg-neon-green text-black"
                // variant="primary" // Override styles manually or add a variant?
                // Let's rely on standard button but maybe style it up
                variant="primary"
            >
                START GAME 🎮
            </Button>
        ) : (
             <div className="text-xl text-neon-blue bg-blue-900/30 px-6 py-3 rounded-lg border border-neon-blue">
                Waiting for host to start...
             </div>
        )}
      </div>
    </div>
  );
};
