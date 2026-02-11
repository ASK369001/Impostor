import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Button } from '../components/ui/Button';
import { motion } from 'framer-motion';

export const LandingPage = () => {
  const { createRoom, joinRoom } = useGame();
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [mode, setMode] = useState<'menu' | 'join'>('menu');

  const handleCreate = () => {
    if (!name.trim()) return alert('ENTER NAME PLZ 😤');
    createRoom(name);
  };

  const handleJoin = () => {
    if (!name.trim() || !roomId.trim()) return alert('ENTER NAME & CODE 😤');
    joinRoom(roomId, name);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-8 p-4">
      <motion.h1 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-6xl md:text-8xl font-funky text-transparent bg-clip-text bg-gradient-to-r from-neon-pink to-neon-blue drop-shadow-[0_0_15px_rgba(255,0,255,0.5)] text-center"
      >
        IMPOSTER<br/>GAME 🤫
      </motion.h1>

      <div className="bg-gray-800/80 backdrop-blur-sm p-8 rounded-3xl border-2 border-neon-purple shadow-[0_0_30px_rgba(157,0,255,0.3)] w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col gap-2">
           <label className="text-neon-green font-funky ml-2">WHO ARE YOU?</label>
           <input 
             value={name}
             onChange={(e) => setName(e.target.value)}
             placeholder="Gamer Tag"
             className="bg-gray-900 border-2 border-neon-blue rounded-xl px-4 py-3 text-white font-bold text-xl outline-none focus:border-neon-pink transition-all placeholder:text-gray-600"
           />
        </div>

        {mode === 'menu' ? (
          <div className="flex flex-col gap-4">
            <Button onClick={handleCreate} className="w-full">
              CREATE ROOM 🏠
            </Button>
            <Button 
              variant="secondary" 
              onClick={() => setMode('join')}
              className="w-full"
            >
              JOIN ROOM 🔑
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
             <div className="flex flex-col gap-2">
                <label className="text-neon-green font-funky ml-2">ROOM CODE</label>
                <input 
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                  placeholder="XY12Z"
                  maxLength={6}
                  className="bg-gray-900 border-2 border-neon-blue rounded-xl px-4 py-3 text-white font-bold text-xl outline-none focus:border-neon-pink transition-all placeholder:text-gray-600 uppercase tracking-widest text-center"
                />
             </div>
            <Button onClick={handleJoin} className="w-full">
              ENTER 🚀
            </Button>
            <div 
              onClick={() => setMode('menu')}
              className="text-center text-gray-400 hover:text-white cursor-pointer underline"
            >
              Back
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
