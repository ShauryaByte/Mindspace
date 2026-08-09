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

/**
 * Persisted payload that allows a completed AI analysis to be reopened
 * without regenerating it. `input` holds the original user input/context
 * (plus any feature state needed to render), `result` holds the original
 * structured AI result.
 */
export interface HistorySessionData {
  input: Record<string, unknown>;
  result: Record<string, unknown>;
}

export interface HistoryEntry {
  id: string;
  userId: string;
  experienceId: string;
  experienceTitle: string;
  action: string;
  timestamp: string;
  session?: HistorySessionData;
}
