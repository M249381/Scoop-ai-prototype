export type MessageSender = 'user' | 'ai';

export interface Message {
  id: number;
  text: string;
  sender: MessageSender;
  timestamp: number;
}

export type AvatarMood = 'neutral' | 'impressed' | 'skeptical' | 'thinking';
