'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import ChatButton from './ChatButton';
import MessageBubble from './MessageBubble';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <ChatButton onClick={() => setIsOpen(true)} isOpen={isOpen} />
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-6 right-6 w-96 h-[500px] bg-white border border-gray-200 rounded-lg shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex -space-x-2">
                  {/* Avatar group based on Figma design */}
                  <div className="w-6 h-6 rounded-full border-2 border-white" style={{ backgroundColor: '#007AFF' }}></div>
                  <div className="w-6 h-6 rounded-full bg-green-500 border-2 border-white"></div>
                  <div className="w-6 h-6 rounded-full bg-purple-500 border-2 border-white"></div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-800" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>HR Assistant</h3>
                  <p className="text-xs text-gray-500" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>Online now</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={16} className="text-gray-500" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 px-4 py-4 bg-white overflow-y-auto">
              {/* Date header */}
              <div className="text-center mb-4">
                <span 
                  style={{
                    fontFamily: 'var(--font-inter), Inter, sans-serif',
                    fontSize: '12px',
                    lineHeight: '14px',
                    fontWeight: 400,
                    color: '#666668'
                  }}
                >
                  Today
                </span>
              </div>
              
              {/* Welcome message from HR Assistant */}
              <MessageBubble 
                message="Hi! I'm your HR assistant. I can help you with questions about benefits, policies, payroll, and more. What can I help you with today?" 
                isUser={false} 
                time="Just now"
                sender={{
                  name: "HR Assistant",
                  role: "AI Assistant",
                  avatar: "#007AFF"
                }}
                showTail={true}
              />
            </div>

            {/* Input Area - Figma Design */}
            <div className="bg-white border-t" style={{ borderColor: '#E5E5EA' }}>
              <div className="flex items-center h-12">
                {/* Emoji Selector */}
                <div className="w-10 h-12 flex items-center justify-center">
                  <button className="w-4 h-4 flex items-center justify-center">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="7" stroke="#2C2C2E" strokeWidth="1" fill="none"/>
                      <circle cx="6" cy="6.5" r="1" fill="#2C2C2E"/>
                      <circle cx="10" cy="6.5" r="1" fill="#2C2C2E"/>
                      <path d="M5.5 10.5C6.5 11.5 9.5 11.5 10.5 10.5" stroke="#2C2C2E" strokeWidth="1" fill="none"/>
                    </svg>
                  </button>
                </div>

                {/* Input Field */}
                <div className="flex-1 px-0 py-3.5">
                  <input
                    type="text"
                    placeholder="Start typing..."
                    className="w-full text-sm bg-transparent border-none outline-none placeholder-gray-400"
                    style={{ 
                      color: '#666668',
                      fontFamily: 'var(--font-inter), Inter, sans-serif',
                      fontSize: '14px',
                      lineHeight: '20px'
                    }}
                  />
                </div>

                {/* Action Buttons */}
                <div className="w-18 h-12 flex items-center justify-center space-x-2">
                  {/* @ Mention Button */}
                  <button className="w-4 h-4 flex items-center justify-center">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="6" stroke="#3D3D3D" strokeWidth="1.2" fill="none"/>
                      <circle cx="8" cy="8" r="2.5" stroke="#3D3D3D" strokeWidth="1.2" fill="none"/>
                      <path d="M13.5 8v1.5c0 1.5-1 2.5-2.5 2.5s-2.5-1-2.5-2.5" stroke="#3D3D3D" strokeWidth="1.2" fill="none"/>
                    </svg>
                  </button>
                  
                  {/* Send Button */}
                  <button className="w-4 h-4 flex items-center justify-center ml-2">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M1 1L15 8L1 15L6 8L1 1Z" fill="#8E8E93"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}