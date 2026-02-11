import { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { Button } from '../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';

export const GamePage = () => {
  const { gameState, playerId, submitClue, submitVote, endVoting } = useGame();
  const [clue, setClue] = useState('');
  const [hasVoted, setHasVoted] = useState(false);

  // Reset local state on phase change
  useEffect(() => {
    setClue('');
    setHasVoted(false);
  }, [gameState?.phase]);

  if (!gameState) return null;

  const me = gameState.players.find(p => p.id === playerId);
  const isMyTurn = gameState.currentTurn === playerId;
  const isResults = gameState.phase === 'results';

  // Sort players generally but maybe keep stable order?
  // Let's just map.

  return (
    <div className="flex flex-col min-h-screen p-2 md:p-4 max-w-6xl mx-auto w-full relative">
      
      {/* HEADER: Secret Word + Timer */}
      <header className="flex justify-between items-center bg-gray-900/80 p-4 rounded-xl border border-gray-700 mb-4 sticky top-0 z-10 backdrop-blur">
         <div className="flex flex-col">
            <span className="text-gray-400 text-xs uppercase tracking-widest">Secret Word</span>
            <div className="text-2xl md:text-3xl font-funky text-neon-yellow text-amber-400">
               {me?.role === 'imposter' ? '?? ??? ??' : gameState.secretWord}
               {me?.role === 'imposter' && <span className="text-sm ml-2 text-red-500 animate-pulse">(YOU ARE IMPOSTER)</span>}
            </div>
         </div>
         <div className={`text-3xl md:text-5xl font-black ${gameState.timer < 5 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
            {gameState.timer}s
         </div>
      </header>

      {/* RESULT OVERLAY */}
      {isResults && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center flex-col gap-6 p-4">
            <h1 className="text-6xl md:text-8xl font-funky text-center animate-bounce">
                {gameState.winner === 'innocents' ? '😇 INNOCENTS WIN!' : '😈 IMPOSTERS WIN!'}
            </h1>
            <div className="text-2xl text-gray-300">
                The word was: <span className="text-neon-green font-bold">{gameState.secretWord}</span>
            </div>
            {me?.isHost && (
                <Button onClick={() => window.location.reload()} className="mt-8">
                    PLAY AGAIN 🔄
                </Button>
            )}
        </div>
      )}

      {/* GAME AREA */}
      <div className="flex-1 flex flex-col gap-4">
        
        {/* PHASE: CLUES */}
        {gameState.phase === 'clues' && (
            <div className="flex-1 flex flex-col justify-center items-center relative min-h-[300px]">
                <div className="flex flex-wrap justify-center gap-4 w-full">
                    {/* Clue Bubbles */}
                    <AnimatePresence>
                        {gameState.clues.map((c, i) => {
                             const p = gameState.players.find(pl => pl.id === c.playerId);
                             return (
                                 <motion.div 
                                    key={`${c.playerId}-${i}`}
                                    initial={{ scale: 0, y: 50 }}
                                    animate={{ scale: 1, y: 0 }}
                                    className="bg-white text-black px-4 py-2 rounded-xl rounded-bl-none border-4 border-neon-blue font-bold text-lg shadow-lg max-w-[200px]"
                                 >
                                    <div className="text-xs text-gray-500 uppercase">{p?.name}</div>
                                    {c.clue}
                                 </motion.div>
                             )
                        })}
                    </AnimatePresence>
                </div>
                
                {/* Input Area */}
                {isMyTurn ? (
                    <div className="mt-auto w-full max-w-md p-4 bg-gray-800 rounded-2xl border-2 border-neon-green shadow-[0_0_20px_rgba(0,255,0,0.3)] animate-pulse-fast">
                        <div className="text-center font-funky text-neon-green mb-2">YOUR TURN! GIVE A CLUE!</div>
                        <div className="flex gap-2">
                            <input 
                                className="flex-1 bg-black text-white px-4 py-2 rounded-lg border border-gray-600 outline-none focus:border-neon-green"
                                placeholder="1 word..."
                                value={clue}
                                onChange={e => setClue(e.target.value.trim().split(' ')[0])} // Force 1 word essentially
                                onKeyDown={e => e.key === 'Enter' && clue && submitClue(clue)}
                                autoFocus
                            />
                            <Button size="sm" onClick={() => submitClue(clue)} disabled={!clue}>SEND</Button>
                        </div>
                    </div>
                ) : (
                     <div className="mt-auto text-gray-500 animate-pulse">
                        Waiting for {gameState.players.find(p => p.id === gameState.currentTurn)?.name}...
                     </div>
                )}
            </div>
        )}

        {/* PHASE: VOTING */}
        {gameState.phase === 'voting' && (
            <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-4 p-4">
                 {gameState.players.filter(p => p.alive).map(p => (
                     <motion.div
                        key={p.id}
                        whileHover={{ scale: 1.05 }}
                        className={`bg-gray-800 rounded-xl p-4 flex flex-col items-center gap-2 border-4 cursor-pointer relative ${hasVoted ? 'opacity-50 pointer-events-none' : 'hover:border-red-500 hover:shadow-[0_0_20px_red]'}`}
                        onClick={() => {
                            if (p.id !== playerId && !hasVoted) {
                                submitVote(p.id);
                                setHasVoted(true);
                            }
                        }}
                     >
                         <div className="text-5xl">{p.avatar}</div>
                         <div className="font-bold text-lg">{p.name}</div>
                         {/* Sus Meter */}
                         <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden mt-2">
                            <motion.div 
                                className="h-full bg-red-600"
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(100, p.suspicion)}%` }}
                             />
                         </div>
                         <div className="text-xs text-red-500 font-bold uppercase tracking-wider">SUS LEVEL</div>
                     </motion.div>
                 ))}
            </div>
        )}
      </div>

      {/* Player Bar (Bottom) */}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
         {gameState.players.map(p => (
             <div key={p.id} className={`flex flex-col items-center min-w-[60px] ${p.alive ? 'opacity-100' : 'opacity-30 grayscale'}`}>
                 <div className="text-2xl relative">
                    {p.avatar}
                    {!p.alive && <div className="absolute inset-0 flex items-center justify-center text-red-600 font-bold text-xs rotate-12 bg-black/50 rounded-full">DEAD</div>}
                 </div>
                 <div className="text-xs truncate max-w-[60px]">{p.name}</div>
             </div>
         ))}
      </div>

      {me?.isHost && gameState.phase === 'voting' && (
          <div className="fixed bottom-20 right-4">
              <Button variant="danger" onClick={endVoting}>FORCE END VOTE 🛑</Button>
          </div>
      )}

    </div>
  );
};
