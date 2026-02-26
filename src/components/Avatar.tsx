import React from 'react';
import type { AvatarMood } from '../types';

interface AvatarProps {
  mood: AvatarMood;
  isTyping: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({ mood, isTyping }) => {
  const getHeadTilt = () => {
    switch (mood) {
      case 'impressed': return 'rotate-2';
      case 'skeptical': return '-rotate-3 scale-105';
      case 'thinking': return 'rotate-1 animate-pulse';
      default: return 'rotate-0';
    }
  };

  const getMouthPath = () => {
    switch (mood) {
      case 'impressed': return "M88,135 Q100,150 112,135";
      case 'skeptical': return "M92,138 Q100,135 108,132";
      case 'thinking': return "M95,138 L105,138";
      default: return "M92,140 Q100,142 108,140";
    }
  };

  return (
    <div className="relative w-48 h-48 flex items-center justify-center">
      {/* Glow Effect */}
      <div className={`absolute -inset-8 transition-all duration-700 blur-2xl rounded-full ${
        mood === 'impressed' ? 'bg-cyan-500/20 opacity-100' :
        mood === 'skeptical' ? 'bg-orange-500/20 opacity-100' :
        mood === 'thinking' ? 'bg-purple-500/20 opacity-100' : 'bg-transparent opacity-0'
      }`}></div>

      <div className={`relative w-40 h-40 rounded-full border border-white/5 bg-slate-950/40 backdrop-blur-xl overflow-hidden transition-all duration-500 ${getHeadTilt()}`}>
        <svg viewBox="0 0 200 200" className="w-full h-full">
          {/* Hair Back */}
          <path d="M40,100 Q40,40 100,40 Q160,40 160,100 L160,160 L40,160 Z" fill="#3D2B1F" />
          
          {/* Face Shape */}
          <path d="M65,95 Q65,155 100,155 Q135,155 135,95 Q135,50 100,50 Q65,50 65,95" fill="#F5D0C1" />
          
          {/* Hair Front - Bob Cut */}
          <path d="M40,100 Q40,40 100,40 Q145,40 160,90 Q170,110 165,135 Q160,150 145,145 Q130,120 115,110 Q100,100 85,115 Q70,130 55,120 Q40,110 40,100" fill="#4E342E" />

          {/* Glasses */}
          <g stroke="#111" strokeWidth="4.5" fill="none">
            <rect x="71" y="87" width="26" height="18" rx="2" />
            <rect x="103" y="87" width="26" height="18" rx="2" />
            <path d="M97,96 L103,96" strokeWidth="3" />
            <path d="M60,96 L71,96" strokeWidth="1.5" />
            <path d="M129,96 L140,96" strokeWidth="1.5" />
          </g>

          {/* Eyes */}
          <circle cx="84" cy="96" r="2" fill="#222" />
          <circle cx="116" cy="96" r="2" fill="#222" />

          {/* Features */}
          <path d="M97,118 Q100,121 103,118" stroke="#D1A796" strokeWidth="1" fill="none" />
          
          {/* Mouth */}
          <path 
            d={getMouthPath()} 
            stroke="#C68E7E" 
            strokeWidth="2.5" 
            strokeLinecap="round"
            fill="none" 
            className="transition-all duration-200"
          />

          {/* Clothing */}
          <path d="M40,170 Q40,165 100,165 Q160,165 160,170 L180,210 L20,210 Z" fill="#0F172A" />
          <path d="M82,165 L100,195 L118,165 Z" fill="#FFFFFF" />
          
          {/* Scarf */}
          <path d="M85,166 Q100,185 115,166 L110,174 Q100,182 90,174 Z" fill="#E2E8F0" />
        </svg>
      </div>

      {isTyping && (
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
          <div className="flex space-x-1">
            <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce"></div>
            <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-75"></div>
            <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-150"></div>
          </div>
        </div>
      )}
    </div>
  );
};
