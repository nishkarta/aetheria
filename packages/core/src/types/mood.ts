import { MoodScore } from './entry';

export interface MoodOption {
  score: MoodScore;
  emoji: string;
  label: string;
  color: string;
}

export const MOOD_OPTIONS: MoodOption[] = [
  { score: 1, emoji: '🌧️', label: 'Downpour', color: '#64748b' },
  { score: 2, emoji: '☁️', label: 'Overcast', color: '#94a3b8' },
  { score: 3, emoji: '🌱', label: 'Grounding', color: '#10b981' },
  { score: 4, emoji: '☀️', label: 'Sunny', color: '#f59e0b' },
  { score: 5, emoji: '✨', label: 'Luminous', color: '#8b5cf6' },
];
