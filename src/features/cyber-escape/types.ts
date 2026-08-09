/**
 * Cyber Escape / SOC Logs Feature Types & Interfaces
 */

export type LogType =
  | 'WINDOWS_EVENT'
  | 'AUTHENTICATION'
  | 'DNS'
  | 'NETWORK'
  | 'PROCESS'
  | 'FIREWALL'
  | 'ENDPOINT'
  | 'WEB_PROXY';

export type EventSeverity = 'INFO' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type UserEventMarking = 'IMPORTANT' | 'SUSPICIOUS' | 'RELEVANT' | 'NOISE';

export type QualitativeRating = 'STRONG' | 'MIXED' | 'NEEDS_WORK';

export interface IncidentAlert {
  id: string;
  severity: EventSeverity;
  timestamp: string;
  ruleName: string;
  summary: string;
  affectedAsset: string;
  source: string;
}

export interface LogEvent {
  id: string;
  timestamp: string;
  logType: LogType;
  host: string;
  user: string;
  sourceIp: string;
  destinationIp: string;
  process?: string;
  eventId?: number;
  message: string;
  severity: EventSeverity;
  tags: string[];
  isSuspiciousInGroundTruth?: boolean;
}

export interface IndicatorOfCompromise {
  id: string;
  type: 'IP' | 'DOMAIN' | 'HOSTNAME' | 'PROCESS' | 'HASH' | 'USER';
  value: string;
  context: string;
}

export interface HypothesisOption {
  id: string;
  title: string;
  premise: string;
}

export interface ResponseActionOption {
  id: string;
  title: string;
  description: string;
  recommendationType: 'ISOLATE_HOST' | 'RESET_ACCOUNT' | 'ESCALATE_L2' | 'CLOSE_BENIGN' | 'MONITOR';
}

export interface CyberScenario {
  id: string;
  title: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  alert: IncidentAlert;
  environmentName: string;
  investigationObjective: string;
  events: LogEvent[];
  indicators: IndicatorOfCompromise[];
  hypotheses: HypothesisOption[];
  responseActions: ResponseActionOption[];
  expectedVerdictId: string;
}

export interface HintResponse {
  scenarioId: string;
  remainingHints: number;
  hintMessage: string;
}

export interface FinalEvaluationResponse {
  scenarioId: string;
  selectedHypothesisId: string;
  selectedResponseActionId: string;
  analystNotes: string;
  qualitativeAssessment: {
    triage: QualitativeRating;
    evidenceSelection: QualitativeRating;
    correlation: QualitativeRating;
    responseDecision: QualitativeRating;
    uncertainty: QualitativeRating;
  };
  overallVerdict: 'INVESTIGATION_SOUND' | 'INVESTIGATION_PARTIALLY_SOUND' | 'INVESTIGATION_NEEDS_REVIEW';
  whatYouGotRight: string[];
  whatYouMissed: string[];
  keyInvestigationTakeaway: string;
}

export interface CyberEscapeSessionSummary {
  scenarioId: string;
  scenarioTitle: string;
  overallVerdict: string;
  completedAt: string;
}

/**
 * Input payload stored on a restorable history session: the original
 * scenario and verdict submission context used for the completed evaluation.
 */
export interface CyberEscapeRestoreInput {
  scenarioId: string;
  selectedHypothesisId: string;
  selectedResponseActionId: string;
  analystNotes: string;
}
