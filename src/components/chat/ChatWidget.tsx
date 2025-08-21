'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Maximize2, Minimize2, Plus, ChevronDown, MessageSquare, MessageCircle } from 'lucide-react';
import ChatButton from './ChatButton';
import MessageBubble from './MessageBubble';

interface Message {
  id: string;
  message: string;
  isUser: boolean;
  time: string;
  sender?: {
    name: string;
    role: string;
    avatar: string;
  };
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showConversationList, setShowConversationList] = useState(false);
  const conversationListRef = useRef<HTMLDivElement>(null);
  
  // Initialize with one default conversation
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: '1',
      title: 'New Chat',
      createdAt: new Date(),
      messages: [
        {
          id: '1',
          message: "Hi! I'm your HR assistant. I can help you with questions about benefits, policies, payroll, and more. What can I help you with today?",
          isUser: false,
          time: "Just now",
          sender: {
            name: "HR Assistant",
            role: "AI Assistant",
            avatar: "#007AFF"
          }
        }
      ]
    }
  ]);
  const [activeConversationId, setActiveConversationId] = useState('1');
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get current active conversation
  const activeConversation = conversations.find(conv => conv.id === activeConversationId);
  const messages = activeConversation?.messages || [];

  // Pre-defined suggestions
  const suggestedQuestions = [
    "What are my vacation benefits?",
    "How do I submit an expense report?", 
    "What's the company dress code policy?",
    "Tell me about health insurance options",
    "How do I request time off?",
    "What are the remote work guidelines?"
  ];

  // Check if this is the first conversation (only welcome message)
  const isFirstConversation = messages.length === 1 && !messages.some(m => m.isUser);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Close conversation list when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (conversationListRef.current && !conversationListRef.current.contains(event.target as Node)) {
        setShowConversationList(false);
      }
    };

    if (showConversationList) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showConversationList]);

  // Conversation management functions
  const createNewConversation = () => {
    const newConversation: Conversation = {
      id: Date.now().toString(),
      title: 'New Chat',
      createdAt: new Date(),
      messages: [
        {
          id: Date.now().toString(),
          message: "Hi! I'm your HR assistant. I can help you with questions about benefits, policies, payroll, and more. What can I help you with today?",
          isUser: false,
          time: "Just now",
          sender: {
            name: "HR Assistant",
            role: "AI Assistant",
            avatar: "#007AFF"
          }
        }
      ]
    };
    
    setConversations(prev => [...prev, newConversation]);
    setActiveConversationId(newConversation.id);
  };

  const switchConversation = (conversationId: string) => {
    setActiveConversationId(conversationId);
  };

  const closeConversation = (conversationId: string) => {
    if (conversations.length <= 1) return; // Don't close if it's the only conversation
    
    setConversations(prev => prev.filter(conv => conv.id !== conversationId));
    
    // If we're closing the active conversation, switch to the first available one
    if (conversationId === activeConversationId) {
      const remainingConversations = conversations.filter(conv => conv.id !== conversationId);
      if (remainingConversations.length > 0) {
        setActiveConversationId(remainingConversations[0].id);
      }
    }
  };

  const updateConversationTitle = (conversationId: string, newTitle: string) => {
    setConversations(prev => prev.map(conv => 
      conv.id === conversationId 
        ? { ...conv, title: newTitle }
        : conv
    ));
  };

  const addMessageToConversation = (conversationId: string, message: Message) => {
    setConversations(prev => prev.map(conv => 
      conv.id === conversationId 
        ? { ...conv, messages: [...conv.messages, message] }
        : conv
    ));
  };

  const sendMessage = async () => {
    sendMessageWithText(inputValue);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
    // Auto-send the suggestion
    sendMessageWithText(suggestion);
  };

  const sendMessageWithText = async (messageText: string) => {
    if (!messageText.trim() || isLoading || !activeConversation) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      message: messageText,
      isUser: true,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Add user message to active conversation
    addMessageToConversation(activeConversationId, userMessage);
    
    // Auto-generate conversation title from first user message
    if (activeConversation.title === 'New Chat' && isFirstConversation) {
      const title = messageText.length > 30 ? messageText.substring(0, 30) + '...' : messageText;
      updateConversationTitle(activeConversationId, title);
    }
    
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageText,
          conversationHistory: activeConversation.messages.filter(m => m.isUser || m.sender?.name === "HR Assistant").slice(-10)
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        message: data.message,
        isUser: false,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sender: {
          name: "HR Assistant",
          role: "AI Assistant",
          avatar: "#007AFF"
        }
      };

      addMessageToConversation(activeConversationId, assistantMessage);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        message: "Sorry, I'm having trouble connecting right now. Please try again.",
        isUser: false,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sender: {
          name: "HR Assistant",
          role: "AI Assistant",
          avatar: "#007AFF"
        }
      };
      addMessageToConversation(activeConversationId, errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <ChatButton onClick={() => setIsOpen(true)} isOpen={isOpen} />
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
              width: isExpanded ? 600 : 480,
              height: isExpanded ? 750 : 650
            }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-6 right-6 bg-white border border-gray-200 rounded-lg shadow-2xl z-50 flex flex-col overflow-hidden"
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
                  <p className="text-xs text-gray-500" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
                    {activeConversation?.title === 'New Chat' ? 'Online now' : activeConversation?.title}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {/* New Chat Button */}
                <button
                  onClick={createNewConversation}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                  title="New chat"
                >
                  <Plus size={16} className="text-gray-500" />
                </button>
                
                {/* Conversations List Button - only show if multiple conversations */}
                {conversations.length > 1 && (
                  <button
                    onClick={() => setShowConversationList(!showConversationList)}
                    className="p-1 hover:bg-gray-100 rounded-full transition-colors relative"
                    title="All conversations"
                  >
                    <MessageCircle size={16} className="text-gray-500" />
                    {/* Conversation count badge */}
                    <div 
                      className="absolute -top-1 -right-1 bg-blue-500 text-white rounded-full flex items-center justify-center"
                      style={{
                        width: '16px',
                        height: '16px',
                        fontSize: '10px',
                        fontFamily: 'var(--font-inter), Inter, sans-serif',
                        fontWeight: 600
                      }}
                    >
                      {conversations.length}
                    </div>
                  </button>
                )}
                
                {/* Expand/Collapse Button */}
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                  title={isExpanded ? "Collapse" : "Expand"}
                >
                  {isExpanded ? (
                    <Minimize2 size={16} className="text-gray-500" />
                  ) : (
                    <Maximize2 size={16} className="text-gray-500" />
                  )}
                </button>
                
                {/* Close Button */}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                  title="Close"
                >
                  <X size={16} className="text-gray-500" />
                </button>
              </div>
            </div>

            {/* Conversation List Dropdown */}
            {showConversationList && (
              <div 
                ref={conversationListRef}
                className="absolute top-16 right-4 bg-white border border-gray-200 rounded-md shadow-lg z-10 py-1 min-w-64"
                style={{ maxHeight: '200px', overflowY: 'auto', width: '250px' }}
              >
                {conversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    onClick={() => {
                      switchConversation(conversation.id);
                      setShowConversationList(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 text-left hover:bg-gray-50 transition-colors text-sm group ${
                      conversation.id === activeConversationId ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                    }`}
                    style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}
                  >
                    <span className="truncate flex-1 min-w-0">
                      {conversation.title}
                    </span>
                    <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                      <span className="text-xs text-gray-400">
                        {conversation.messages.length - 1}
                      </span>
                      {conversations.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            closeConversation(conversation.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-gray-300 rounded transition-all"
                        >
                          <X size={10} className="text-gray-500" />
                        </button>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}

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
              
              {/* Dynamic Messages */}
              {messages.map((msg, index) => (
                <MessageBubble 
                  key={msg.id}
                  message={msg.message} 
                  isUser={msg.isUser} 
                  time={msg.time}
                  sender={msg.sender}
                  showTail={index === messages.length - 1 || messages[index + 1]?.isUser !== msg.isUser}
                />
              ))}
              
              {/* Suggested Questions - Only show for first conversation */}
              {isFirstConversation && !isLoading && (
                <div className="mt-4 mb-4">
                  <div className="mb-3">
                    <span 
                      style={{
                        fontFamily: 'var(--font-inter), Inter, sans-serif',
                        fontSize: '13px',
                        lineHeight: '16px',
                        fontWeight: 500,
                        color: '#666668'
                      }}
                    >
                      Try asking about:
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {suggestedQuestions.map((question, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(question)}
                        className="px-3 py-2 rounded-full text-sm transition-all duration-200 hover:scale-105"
                        style={{
                          backgroundColor: '#F2F2F7',
                          color: '#2C2C2E',
                          fontFamily: 'var(--font-inter), Inter, sans-serif',
                          fontSize: '13px',
                          lineHeight: '16px',
                          fontWeight: 400,
                          border: 'none',
                          cursor: 'pointer'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#E5E5EA';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#F2F2F7';
                        }}
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Loading indicator */}
              {isLoading && (
                <div className="flex items-start mb-4 gap-2">
                  <div className="w-8 h-8 relative flex-shrink-0">
                    <div 
                      className="w-8 h-8 rounded-full border-2"
                      style={{ 
                        backgroundColor: '#F2F2F7',
                        borderColor: 'rgba(30, 30, 30, 0.1)'
                      }}
                    ></div>
                    <div 
                      className="absolute w-2.5 h-2.5 rounded-full border"
                      style={{
                        backgroundColor: '#34C759',
                        borderColor: '#FFFFFF',
                        borderWidth: '1.25px',
                        bottom: '0px',
                        right: '0px'
                      }}
                    ></div>
                  </div>
                  <div className="flex flex-col max-w-xs">
                    <div className="flex flex-row items-center gap-2 mb-1">
                      <span 
                        style={{
                          fontFamily: 'var(--font-inter), Inter, sans-serif',
                          fontSize: '14px',
                          lineHeight: '18px',
                          fontWeight: 600,
                          color: '#2C2C2E'
                        }}
                      >
                        HR Assistant
                      </span>
                      <span 
                        style={{
                          fontFamily: 'var(--font-inter), Inter, sans-serif',
                          fontSize: '12px',
                          lineHeight: '14px',
                          fontWeight: 400,
                          color: '#666668'
                        }}
                      >
                        AI Assistant
                      </span>
                    </div>
                    <div 
                      className="px-3 py-2 rounded-lg"
                      style={{
                        backgroundColor: '#F2F2F7',
                        borderRadius: '6px'
                      }}
                    >
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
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
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={isLoading}
                    className="w-full text-sm bg-transparent border-none outline-none placeholder-gray-400 disabled:opacity-50"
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
                  <button 
                    onClick={sendMessage}
                    disabled={!inputValue.trim() || isLoading}
                    className="w-4 h-4 flex items-center justify-center ml-2 disabled:opacity-50"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M1 1L15 8L1 15L6 8L1 1Z" fill={!inputValue.trim() || isLoading ? "#8E8E93" : "#007AFF"}/>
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