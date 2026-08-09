/**
 * Domain definitions for User and User Profile
 */

export type UserRole = 'user' | 'admin';
export type UserAccountStatus = 'active' | 'suspended';

export interface User {
  id: string;
  email: string;
  username: string;
  role?: UserRole;
  status?: UserAccountStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  userId: string;
  username?: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  role?: UserRole;
  status?: UserAccountStatus;
  createdAt?: string;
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
