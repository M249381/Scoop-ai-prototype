import React from 'react';
import type { Message } from '../types';

interface ChatBubbleProps {
  message: Message;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isAI = message.sender === 'ai';
  
  return (
    <div className={`flex ${isAI ? 'justify-start' : 'justify-end'} animate-fadeIn mb-4`}>
      <div className={`max-w-lg px-4 py-3 rounded-2xl ${
        isAI 
          ? 'bg-slate-900 text-slate-300 border border-slate-800' 
          : 'bg-cyan-900/30 text-white border border-cyan-800/30 shadow-lg shadow-cyan-900/10'
      }`}>
        {isAI && <div className="text-[10px] uppercase tracking-widest text-orange-500 font-bold mb-1">Arrington</div>}
        <p className={`text-sm leading-relaxed ${isAI ? 'font-serif' : ''}`}>
          {message.text}
        </p>
        <span className="text-[10px] text-slate-600 mt-2 block text-right">
          {new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </span>
      </div>
    </div>
  );
};
