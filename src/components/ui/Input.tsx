import React, { InputHTMLAttributes } from 'react';
import { cn } from './Button';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input: React.FC<InputProps> = ({ className, label, ...props }) => {
  return (
    <div className="flex flex-col gap-2 w-full">
      {label && <label className="text-neon-green font-funky text-lg ml-2">{label}</label>}
      <input 
        className={cn(
          "bg-gray-800 border-2 border-neon-blue rounded-xl px-4 py-3 text-white font-bold text-xl outline-none focus:border-neon-pink focus:shadow-[0_0_15px_rgba(255,0,255,0.3)] transition-all placeholder:text-gray-500",
          className
        )}
        {...props}
      />
    </div>
  );
};
