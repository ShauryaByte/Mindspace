/**
 * Internet Detective Feature Types & Interfaces
 */

export type SourceType =
  | 'PRIMARY_OFFICIAL'
  | 'INDEPENDENT_REPORTING'
  | 'SECONDARY_ANALYSIS'
  | 'OPINION_COMMENTARY'
  | 'COMMUNITY_FORUM';

export type UserEvidenceClassification = 'SUPPORTS' | 'CONTRADICTS' | 'NEUTRAL' | 'UNCLEAR';

export type QualitativeRating = 'STRONG' | 'MIXED' | 'NEEDS_WORK';

export interface SourceInfo {
  id: string;
  name: string;
  domain: string;
  url: string;
  sourceType: SourceType;
  reliabilityContext: string;
}

export interface EvidenceItem {
  id: string;
  sourceId: string;
  sourceName: string;
  title: string;
  url: string;
  publishedAt: string;
  retrievedAt: string;
  claim: string;
  excerpt: string;
  evidenceType: 'DOCUMENTARY' | 'TECHNICAL_LOG' | 'STATEMENT' | 'REPORT';
  userClassification?: UserEvidenceClassification;
  isBookmarked?: boolean;
}

export interface TimelineEvent {
  id: string;
  date: string;
  eventTitle: string;
  description: string;
  sourceId: string;
}

export interface HypothesisOption {
  id: string;
  title: string;
  premise: string;
}

export interface InvestigationCase {
  id: string;
  title: string;
  premise: string;
  investigationQuestion: string;
  category: 'CYBERSECURITY' | 'TECH_HISTORY' | 'MEDIA_LITERACY' | 'SCIENCE';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  knownInformation: string[];
  unknownInformation: string[];
  sources: SourceInfo[];
  evidenceList: EvidenceItem[];
  timeline: TimelineEvent[];
  hypotheses: HypothesisOption[];
}

export interface ContradictionAnalysisResponse {
  caseId: string;
  conflictingPairs: {
    evidenceIdA: string;
    evidenceIdB: string;
    conflictType: 'TIMELINE_MISMATCH' | 'DIRECT_CLAIM_CONTRADICTION' | 'DEFINITION_DIFFERENCE' | 'MISSING_CONTEXT';
    explanation: string;
  }[];
  analysisSummary: string;
}

export interface FinalEvaluationResponse {
  caseId: string;
  selectedHypothesisId: string;
  userReasoning: string;
  qualitativeAssessment: {
    sourceAwareness: QualitativeRating;
    evidenceUse: QualitativeRating;
    reasoningQuality: QualitativeRating;
    uncertaintyAwareness: QualitativeRating;
  };
  whatYouGotRight: string[];
  whatYouMissed: string[];
  strongestEvidenceUsed: string;
  weakestAssumption: string;
  remainingUncertainty: string;
}

export interface InternetDetectiveSessionSummary {
  caseId: string;
  caseTitle: string;
  selectedHypothesisTitle: string;
  evaluatedAt: string;
}

/**
 * Input payload stored on a restorable history session: the original
 * case and conclusion submission context used for the completed evaluation.
 */
export interface InternetDetectiveRestoreInput {
  caseId: string;
  selectedHypothesisId: string;
  userReasoning: string;
}
