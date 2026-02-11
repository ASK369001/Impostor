import { motion, HTMLMotionProps } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper for classes
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className,
  ...props 
}) => {
  const baseStyles = "font-funky rounded-full transition-all border-b-4 active:border-b-0 active:translate-y-1 uppercase tracking-wider";
  
  const variants = {
    primary: "bg-neon-pink border-pink-900 text-white hover:brightness-110 shadow-[0_0_15px_rgba(255,0,255,0.5)]",
    secondary: "bg-neon-blue border-blue-900 text-white hover:brightness-110 shadow-[0_0_15px_rgba(68,0,255,0.5)]",
    danger: "bg-red-500 border-red-900 text-white hover:brightness-110"
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-xl",
    lg: "px-8 py-4 text-2xl"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </motion.button>
  );
};
