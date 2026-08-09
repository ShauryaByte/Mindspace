/**
 * Human Benchmark Feature Types & Internal State Definitions
 */

export type ReactionTestState =
  | 'IDLE'
  | 'WAITING'
  | 'GO'
  | 'TRIAL_RESULT'
  | 'FALSE_START'
  | 'SESSION_COMPLETE';

export interface TrialRecord {
  trialNumber: number;
  reactionMs: number;
  isFalseStart: boolean;
}

export interface ReactionSessionSummary {
  validTrialMs: number[];
  averageMs: number;
  fastestMs: number;
  slowestMs: number;
  falseStartCount: number;
  completedAt: string;
}

export interface HumanBenchmarkModuleInfo {
  id: string;
  name: string;
  description: string;
  isAvailable: boolean;
  iconName: string;
}
