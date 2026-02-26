import type { AvatarMood, Message } from '../types';

interface ResponseAnalysis {
  mood: AvatarMood;
  keywords: string[];
  sentiment: 'positive' | 'negative' | 'neutral';
}

const MARKET_KEYWORDS = ['market', 'users', 'customers', 'traction', 'growth', 'revenue', 'tamu', 'sam', 'som', 'addressable'];
const TEAM_KEYWORDS = ['team', 'founders', 'experience', 'background', 'expertise', 'dna', 'dropout', 'engineer'];
const PRODUCT_KEYWORDS = ['product', 'app', 'platform', 'technology', 'ai', 'ml', 'software', 'api', 'stack'];
const COMPETITION_KEYWORDS = ['competitors', 'competition', 'different', 'unique', 'advantage', 'moat', 'google', 'facebook', 'microsoft'];
const MONETIZATION_KEYWORDS = ['money', 'revenue', 'business model', 'pricing', 'monetize', 'saas', 'margin', 'profit', 'cac', 'ltv'];

export const analyzeResponse = (input: string): ResponseAnalysis => {
  const lowerInput = input.toLowerCase();
  
  // Detect keywords
  const keywords = [
    ...MARKET_KEYWORDS.filter(k => lowerInput.includes(k)),
    ...TEAM_KEYWORDS.filter(k => lowerInput.includes(k)),
    ...PRODUCT_KEYWORDS.filter(k => lowerInput.includes(k)),
    ...COMPETITION_KEYWORDS.filter(k => lowerInput.includes(k)),
    ...MONETIZATION_KEYWORDS.filter(k => lowerInput.includes(k))
  ];
  
  // Determine mood based on content
  let mood: AvatarMood = 'neutral';
  
  const words = lowerInput.split(/\s+/);
  const isTooShort = words.length < 10;
  const hasBuzzwords = /revolutionary|disrupt|game-changer|unique|passionate|synergy|visionary|world-class/i.test(lowerInput);
  const hasNumbers = /\d+/.test(lowerInput);
  
  if (isTooShort || hasBuzzwords) {
    mood = 'skeptical';
  } else if (hasNumbers && keywords.length >= 2) {
    mood = 'impressed';
  } else if (lowerInput.includes('?') || words.length > 30) {
    mood = 'thinking';
  }
  
  return {
    mood,
    keywords,
    sentiment: keywords.length > 0 ? 'positive' : 'neutral'
  };
};

export const generateResponse = (userInput: string, conversationHistory: Message[]): string => {
  const lowerInput = userInput.toLowerCase();
  const hasNumbers = /\d/.test(userInput);
  const words = userInput.split(/\s+/);
  const wordCount = words.length;
  
  const usedMessages = new Set(conversationHistory.filter(m => m.sender === 'ai').map(m => m.text));

  const pickUnique = (options: string[]): string | null => {
    const available = options.filter(opt => !usedMessages.has(opt));
    if (available.length === 0) return null;
    return available[Math.floor(Math.random() * available.length)];
  };

  // Immediate dismissal for low effort
  if (wordCount < 8) {
    const shortResponses = [
      "That's not a pitch. That's a sentence. Try again.",
      "I'm losing interest already. Give me some substance.",
      "Is that all? I've got a blog to run. What's the actual deal?",
      "You're wasting your 2 minutes. Get to the point."
    ];
    return pickUnique(shortResponses) || shortResponses[0];
  }

  // Buzzword filter
  if (/revolutionary|disrupt|game-changer|amazing|visionary/i.test(lowerInput)) {
    const buzzwordResponse = "Stop right there. If I hear 'revolutionary' one more time, I'm ending this interview. Every kid with a laptop thinks they're disrupting something. What do you actually DO? In plain English.";
    if (!usedMessages.has(buzzwordResponse)) return buzzwordResponse;
  }

  // Market/Traction
  if (lowerInput.includes('market') || lowerInput.includes('user') || lowerInput.includes('traction') || lowerInput.includes('growth')) {
    if (!hasNumbers) {
      const resp = "You're talking about 'growth' and 'markets' but I don't see any hard data. What's your month-over-month growth? If you don't have numbers, you don't have a business. You have a slide deck.";
      if (!usedMessages.has(resp)) return resp;
    }
    const resp2 = "Okay, so you've got some numbers. How much of that is real usage vs. people clicking around because it's new? Show me the retention. Why do they stay?";
    if (!usedMessages.has(resp2)) return resp2;
  }

  // Competition (The classic Arrington "Google will crush you")
  if (lowerInput.includes('competition') || lowerInput.includes('competitor') || lowerInput.includes('google') || lowerInput.includes('facebook') || lowerInput.includes('apple')) {
    if (lowerInput.includes('no competition') || lowerInput.includes('first of its kind')) {
      const resp = "That's a lie. There's always competition. If you think you're the first, you're either delusional or you haven't used Google. Tell me who's going to try to kill you in six months.";
      if (!usedMessages.has(resp)) return resp;
    }
    const resp2 = "Right, so you're up against the big guys. Why won't they just build this as a weekend project and bake it into their existing platform? What's your unfair advantage?";
    if (!usedMessages.has(resp2)) return resp2;
  }

  // Product vs Feature
  if (lowerInput.includes('feature') || lowerInput.includes('app') || lowerInput.includes('tool')) {
    const resp = "This sounds like a feature, not a product. Why shouldn't this just be a plugin for Chrome or an update to Slack? Convince me this is a standalone company.";
    if (!usedMessages.has(resp)) return resp;
  }

  // Revenue/Monetization
  if (lowerInput.includes('revenue') || lowerInput.includes('money') || lowerInput.includes('business model') || lowerInput.includes('ads')) {
    if (lowerInput.includes('ads') || lowerInput.includes('advertising')) {
      const resp = "Ads? Really? That's your plan? Unless you have tens of millions of users, an ad-based model is a slow death. How do you *actually* make money?";
      if (!usedMessages.has(resp)) return resp;
    }
    if (!hasNumbers) {
      const resp = "Vague business models don't fly anymore. What's the unit economics? How much does it cost to acquire a user, and what's their LTV? Give me the math.";
      if (!usedMessages.has(resp)) return resp;
    }
  }

  // Defensibility
  if (lowerInput.includes('moat') || lowerInput.includes('patent') || lowerInput.includes('proprietary')) {
    const resp = "Patents don't matter in the real world. Speed matters. Network effects matter. What's the actual barrier to entry for a smart team with $5M in funding?";
    if (!usedMessages.has(resp)) return resp;
  }

  // The "Why now?" question
  if (conversationHistory.length >= 4 && !lowerInput.includes('now')) {
    const whyNow = "Why is now the right time for this? This idea has probably been tried five times since 2002. Why did they fail and why will you succeed today?";
    if (!usedMessages.has(whyNow)) return whyNow;
  }

  // Default behavior based on conversation flow
  const aiMessages = conversationHistory.filter(m => m.sender === 'ai');
  
  if (aiMessages.length === 1) {
    const resp = "I've heard the elevator pitch. Now give me the grit. What's the one thing about this business that keeps you up at night?";
    if (!usedMessages.has(resp)) return resp;
  }

  if (aiMessages.length === 2) {
    const resp = "Let's talk about the team. Why you? Are you an engineer who can actually build this, or are you just the 'ideas guy' looking for a co-founder?";
    if (!usedMessages.has(resp)) return resp;
  }

  const sharpFollowUps = [
    "I'm still not sold. It feels soft. What's the killer feature that people can't live without?",
    "You're being too polite. Be aggressive. Tell me why this is going to be a billion-dollar company or stop wasting my time.",
    "I've seen three companies doing this exact same thing in the last week. What's the one secret you know that they don't?",
    "If I gave you $1M right now, exactly how would you spend it? And don't say 'hiring'.",
    "We're done talking about the 'vision'. Talk to me about the product. What does the V1 look like?"
  ];

  return pickUnique(sharpFollowUps) || sharpFollowUps[Math.floor(Math.random() * sharpFollowUps.length)];
};
