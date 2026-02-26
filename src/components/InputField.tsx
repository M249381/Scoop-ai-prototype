import React, { useState, KeyboardEvent } from 'react';

interface InputFieldProps {
  onSend: (message: string) => void;
  disabled: boolean;
}

export const InputField: React.FC<InputFieldProps> = ({ onSend, disabled }) => {
  const [input, setInput] = useState('');

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim() && !disabled) {
      onSend(input.trim());
      setInput('');
    }
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyPress}
        disabled={disabled}
        placeholder="Don't waste my time. Pitch me..."
        className="w-full px-4 py-4 bg-slate-900 border border-slate-700 
        rounded-lg text-white placeholder-slate-600 focus:outline-none 
        focus:border-orange-500 focus:ring-1 focus:ring-orange-500
        transition-all duration-300 disabled:opacity-50 
        disabled:cursor-not-allowed"
      />
      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-[10px] text-slate-500 font-mono">
        PRESS ENTER
      </div>
    </div>
  );
};
