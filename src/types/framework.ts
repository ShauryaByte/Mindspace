/**
 * Shared Experience Framework Contracts & Types
 */

export type ExperienceDomain =
  | 'INVESTIGATE'
  | 'EXPLORE'
  | 'THINK'
  | 'TEST'
  | 'BUILD'
  | 'LEARN';

export type ExperienceStatus =
  | 'planned'
  | 'available'
  | 'beta'
  | 'disabled';

export type ExperienceDifficulty =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'adaptive';

/**
 * Shared Conceptual Lifecycle State Machine
 */
export type ExperienceState =
  | 'IDLE'
  | 'INTRO'
  | 'SETUP'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'RESULT'
  | 'ERROR';

/**
 * Valid state transitions mapping helper
 */
export const VALID_STATE_TRANSITIONS: Record<ExperienceState, ExperienceState[]> = {
  IDLE: ['INTRO', 'ERROR'],
  INTRO: ['SETUP', 'ACTIVE', 'IDLE', 'ERROR'],
  SETUP: ['ACTIVE', 'INTRO', 'IDLE', 'ERROR'],
  ACTIVE: ['COMPLETED', 'RESULT', 'ERROR', 'IDLE'],
  COMPLETED: ['RESULT', 'INTRO', 'IDLE', 'ERROR'],
  RESULT: ['INTRO', 'IDLE', 'ERROR'],
  ERROR: ['IDLE', 'INTRO'],
};

export function isValidStateTransition(fromState: ExperienceState, toState: ExperienceState): boolean {
  return VALID_STATE_TRANSITIONS[fromState]?.includes(toState) ?? false;
}

/**
 * Core Experience Contract Definition
 */
export interface ExperienceContract {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  domain: ExperienceDomain;
  status: ExperienceStatus;
  difficulty: ExperienceDifficulty;
  estimatedDuration: string; // e.g., "10-15 mins"
  route: string; // e.g., "/investigate/internet-detective"
  version: string;
  iconName: string;
  tags: string[];
  requiresAi: boolean;
  supportsScoring: boolean;
  hasQualitativeResults: boolean;
}

/**
 * Shared Session Model
 */
export interface ExperienceSession {
  sessionId: string;
  experienceId: string;
  userId?: string;
  startedAt: string;
  endedAt?: string;
  currentState: ExperienceState;
  completionStatus: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED' | 'FAILED';
  score?: GenericScore;
  result?: GenericResult;
  metadata?: Record<string, unknown>;
}

/**
 * Generic Score Model
 */
export interface GenericScore {
  rawScore?: number;
  percentile?: number;
  accuracyPercentage?: number;
  timeSeconds?: number;
  xpEarned?: number;
}

/**
 * Generic Result Model
 */
export interface GenericResult {
  id: string;
  sessionId: string;
  experienceId: string;
  userId?: string;
  completedAt: string;
  score?: GenericScore;
  metrics?: Record<string, number | string>;
  verdict?: string; // Qualitative verdict/summary
  payload?: Record<string, unknown>; // Structured feature-specific payload
}

/**
 * Feature Module Configuration Schema
 */
export interface ExperienceConfig<TConfig = Record<string, unknown>> {
  experienceId: string;
  defaultSettings: TConfig;
  aiPromptIds?: string[];
}
