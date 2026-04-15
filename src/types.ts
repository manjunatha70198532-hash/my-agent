export type Mode = 'STRICT' | 'MOTIVATION' | 'PLAN' | 'GENERAL' | 'SIMULATION' | 'DECISION';

export interface Goal {
  id: string;
  text: string;
  completed: boolean;
  completedAt?: number;
  deadline?: string;
  category?: string;
}

export interface Habit {
  id: string;
  text: string;
  streak: number;
  lastCompleted?: number; // timestamp
  frequency?: 'daily' | 'weekly';
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high';
}

export type VoicePreference = 'indian-male' | 'indian-female' | 'default';
export type Personality = 'FUTURE_SELF' | 'STRICT_MENTOR' | 'ZEN_MASTER' | 'TECH_BILLIONAIRE' | 'WARNING_FUTURE' | 'BALANCED_FUTURE' | 'CHARISMATIC_FUTURE';
export type Page = 'MAIN' | 'PROFILE' | 'TRACKING' | 'EMOTIONS' | 'EDIT_PROFILE' | 'DASHBOARD' | 'SIMULATIONS' | 'TIMELINE' | 'HISTORY';
export type Theme = 'dark' | 'neon' | 'cyberpunk' | 'light';

export interface EmotionData {
  label: string;
  value: number; // percentage
  color: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  age: number;
  dob: string;
  hobbies: string;
  bio: string;
  voicePreference: VoicePreference;
  personality: Personality;
  theme: Theme;
  wallpaper?: string;
  avatarUrl?: string;
  privacy: 'public' | 'private';
  skills: string;
  createdAt: number;
}

export interface SimulationResult {
  id: string;
  type: 'prediction' | 'what-if' | 'decision';
  input: string;
  output: string;
  probability?: number;
  timestamp: number;
}

export interface DecisionPath {
  label: string;
  outcome: string;
  pros: string[];
  cons: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
}

export interface DecisionTree {
  decision: string;
  paths: DecisionPath[];
  recommendation: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  mode?: Mode;
  decisionTree?: DecisionTree;
  emotions?: Record<string, number>;
  reactions?: string[]; // Array of emojis
}

export interface ChatState {
  profile: UserProfile | null;
  messages: Message[];
  currentMode: Mode;
}
