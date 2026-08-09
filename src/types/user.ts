/**
 * Domain definitions for User and User Profile
 */

export interface User {
  id: string;
  email: string;
  username: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  level: number;
  totalXp: number;
  preferences: UserPreferences;
  stats: UserStats;
}

export interface UserPreferences {
  theme: 'obsidian' | 'cyber' | 'minimal';
  compactView: boolean;
  soundEnabled: boolean;
  aiAssistEnabled: boolean;
}

export interface UserStats {
  experiencesCompleted: number;
  totalTimeSpentSeconds: number;
  currentStreakDays: number;
  bestStreakDays: number;
}
