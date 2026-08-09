/**
 * Domain definitions for Experience Sessions, Scores, and Results
 */

export interface ExperienceSession {
  id: string;
  userId: string;
  experienceId: string;
  startedAt: string;
  completedAt?: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  metadata?: Record<string, unknown>;
}

export interface Score {
  rawScore: number;
  percentile?: number;
  accuracyPercentage?: number;
  timeSeconds?: number;
  xpEarned: number;
}

export interface Result {
  id: string;
  sessionId: string;
  userId: string;
  experienceId: string;
  score: Score;
  summary: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface ProgressLog {
  userId: string;
  experienceId: string;
  totalAttempts: number;
  highScore: number;
  lastPlayedAt: string;
}
