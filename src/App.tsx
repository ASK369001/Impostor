import { GameProvider, useGame } from './context/GameContext';
import { LandingPage } from './pages/LandingPage';
import { LobbyPage } from './pages/LobbyPage';
import { GamePage } from './pages/GamePage';
import { motion } from 'framer-motion';

const GameRouter = () => {
  const { gameState, isConnected } = useGame();

  // Loading state
  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-neon-pink border-t-transparent rounded-full"
        />
        <span className="ml-4 text-white font-funky text-xl">Connecting...</span>
      </div>
    );
  }

  if (!gameState) {
    return <LandingPage />;
  }

  if (gameState.phase === 'lobby') {
    return <LobbyPage />;
  }

  return <GamePage />;
};

function App() {
  return (
    <GameProvider>
       <div className="bg-gray-900 min-h-screen text-white font-sans selection:bg-neon-pink selection:text-white overflow-x-hidden">
         {/* Background Particles could go here */}
         <div className="fixed inset-0 pointer-events-none opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat opacity-5 z-0"></div>
         
         <div className="relative z-10">
            <GameRouter />
         </div>
       </div>
    </GameProvider>
  );
}

export default App;
