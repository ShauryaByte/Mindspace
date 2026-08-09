/**
 * Domain definitions for Platform Achievements, Goals, and History
 */

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  isUnlocked: boolean;
  category: string;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  targetCount: number;
  currentCount: number;
  deadline?: string;
  isCompleted: boolean;
}

export interface HistoryEntry {
  id: string;
  userId: string;
  experienceId: string;
  experienceTitle: string;
  action: string;
  timestamp: string;
}
