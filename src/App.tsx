import React, { useState, useEffect, useRef } from 'react';
import { Avatar } from './components/Avatar';
import { ChatBubble } from './components/ChatBubble';
import { InputField } from './components/InputField';
import { BackgroundParticles } from './components/BackgroundParticles';
import { generateResponse, analyzeResponse } from './utils/aiEngine';
import type { Message, AvatarMood } from './types';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Alright, you've got exactly 2 minutes of my time. What are you building? And don't give me any of that 'making the world a better place' nonsense. How does this make money?",
      sender: 'ai',
      timestamp: Date.now()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [avatarMood, setAvatarMood] = useState<AvatarMood>('neutral');
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes
  const [pressure, setPressure] = useState(20);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const speak = (text: string, callback?: () => void) => {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Attempt to find a suitable voice
    const voices = synth.getVoices();
    utterance.voice = voices.find(v => v.name.includes('Samantha') || v.name.includes('Female')) || voices[0];
    utterance.pitch = 0.9;
    utterance.rate = 1.0;
    
    utterance.onend = () => {
      if (callback) callback();
    };
    
    synth.cancel(); // Stop any current speech
    synth.speak(utterance);
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => setIsListening(true);
      rec.onend = () => {
        setIsListening(false);
        // Restart if not typing and time remains
        if (timeLeft > 0 && !isTyping) {
          try { rec.start(); } catch(e) {}
        }
      };
      
      rec.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        if (transcript.trim().length > 2) {
          handleUserMessage(transcript);
        }
      };

      recognitionRef.current = rec;
    }
  }, [timeLeft, isTyping]);

  const startListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Speech recognition error:", e);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
  };

  useEffect(() => {
    // Start listening on mount
    startListening();
    return () => stopListening();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleUserMessage = async (userInput: string) => {
    const userMessage: Message = {
      id: Date.now(),
      text: userInput,
      sender: 'user',
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    
    const analysis = analyzeResponse(userInput);
    setAvatarMood(analysis.mood);
    
    // Increase pressure based on performance
    if (analysis.mood === 'skeptical') {
      setPressure(p => Math.min(p + 15, 100));
    } else if (analysis.mood === 'impressed') {
      setPressure(p => Math.max(p - 10, 0));
    } else {
      setPressure(p => Math.min(p + 5, 100));
    }
    
    await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 400));
    
    const aiResponse = generateResponse(userInput, messages);
    const aiMessage: Message = {
      id: Date.now() + 1,
      text: aiResponse,
      sender: 'ai',
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, aiMessage]);
    setIsTyping(false);
    speak(aiResponse);
    
    setTimeout(() => setAvatarMood('neutral'), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden font-sans">
      <BackgroundParticles />
      
      <div className="relative z-10 flex flex-col h-screen">
        {/* Header */}
        <header className="p-4 border-b border-slate-900 flex justify-between items-center bg-slate-950/80 backdrop-blur-xl">
          <div className="flex items-center space-x-6">
            <div className={`font-mono text-xl font-bold ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-cyan-500'}`}>
              {formatTime(timeLeft)}
            </div>
            <div className="h-4 w-[1px] bg-slate-800"></div>
            {isListening && (
              <div className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[9px] tracking-[0.2em] text-green-500 font-bold uppercase">Listening</span>
              </div>
            )}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">TechCrunch Disrupt '08</span>
              </div>
              <div className="h-4 w-[1px] bg-slate-800"></div>
              <div className="text-[10px] font-mono text-orange-500 flex items-center space-x-2">
                <span>PRESSURE:</span>
                <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${
                      pressure > 70 ? 'bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.5)]' : 
                      pressure > 40 ? 'bg-orange-500' : 'bg-cyan-500'
                    }`}
                    style={{ width: `${pressure}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
          <div className="text-[8px] tracking-[0.3em] text-slate-600 uppercase font-bold">
            Live Session
          </div>
        </header>

        {/* Avatar section */}
        <div className="flex flex-col items-center pt-8 pb-4">
          <Avatar mood={avatarMood} isTyping={isTyping} />
          <h1 className="mt-4 text-[10px] uppercase tracking-[0.4em] text-slate-500 font-bold">Arrington</h1>
        </div>
        
        {/* Chat area */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 max-w-2xl mx-auto w-full">
          <div className="py-8">
            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
        
        {/* Input area */}
        <div className="p-6 border-t border-slate-900 bg-slate-950/50 backdrop-blur-md">
          <div className="max-w-2xl mx-auto">
            <InputField onSend={handleUserMessage} disabled={isTyping || timeLeft === 0} />
            <div className="flex justify-between items-center mt-4">
              <p className="text-[9px] text-slate-600 uppercase tracking-widest">
                Avoid buzzwords or he'll lose interest.
              </p>
              <p className="text-[9px] text-slate-500 font-mono">
                {messages.filter(m => m.sender === 'user').length} QUESTIONS ANSWERED
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

