'use client';

import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface ChatButtonProps {
  onClick: () => void;
  isOpen: boolean;
}

export default function ChatButton({ onClick, isOpen }: ChatButtonProps) {
  if (isOpen) return null;

  return (
    <motion.button
      onClick={onClick}
      className="fixed bottom-6 right-6 w-16 h-16 text-white rounded-full shadow-xl flex items-center justify-center z-50 relative overflow-hidden"
      style={{ 
        backgroundColor: '#2966FF',
        boxShadow: '0 10px 25px -5px rgba(41, 102, 255, 0.3), 0 10px 10px -5px rgba(41, 102, 255, 0.1)',
        position: 'fixed',
        bottom: '1.5rem',
        right: '1.5rem'
      }}
      whileHover={{ 
        scale: 1.08, 
        backgroundColor: '#1E4FCC',
        boxShadow: '0 20px 35px -5px rgba(41, 102, 255, 0.4), 0 10px 20px -5px rgba(41, 102, 255, 0.2)'
      }}
      whileTap={{ scale: 0.92 }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 280, damping: 25 }}
    >
      <MessageCircle size={26} strokeWidth={2} />
      
      {/* Subtle gradient overlay */}
      <div 
        className="absolute inset-0 rounded-full"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 50%, rgba(0,0,0,0.1) 100%)'
        }}
      />
      
      {/* Enhanced subtle pulse animation */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{ backgroundColor: '#2966FF' }}
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.5, 0.1, 0.5],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </motion.button>
  );
}