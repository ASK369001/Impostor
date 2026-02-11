import React from 'react';
import { motion } from 'framer-motion';

interface AvatarProps {
  avatar: string; // Emoji char
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  isAlive?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({ avatar, size = 'md', className, isAlive = true }) => {
  const sizeClasses = {
    sm: "text-2xl w-10 h-10",
    md: "text-4xl w-16 h-16",
    lg: "text-6xl w-24 h-24"
  };

  return (
    <div className={`relative ${className}`}>
      <motion.div 
        animate={isAlive ? { y: [0, -5, 0] } : { scale: [1, 1.2, 0], opacity: [1, 1, 0] }}
        transition={isAlive ? { repeat: Infinity, duration: 2, ease: "easeInOut" } : { duration: 0.5 }}
        className={`flex items-center justify-center bg-gray-700 rounded-full border-2 border-neon-purple ${sizeClasses[size]}`}
      >
        {avatar}
      </motion.div>
      {!isAlive && (
        <div className="absolute inset-0 flex items-center justify-center text-red-600 font-bold text-lg rotate-12">
          DEAD
        </div>
      )}
    </div>
  );
};
