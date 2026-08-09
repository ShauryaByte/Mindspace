/**
 * Thought Judgment Feature Types & Interfaces
 */

export type QualitativeRating =
  | 'STRONG'
  | 'MODERATE'
  | 'NEEDS_CLARIFICATION'
  | 'LIMITED'
  | 'MISSING'
  | 'COHERENT'
  | 'MIXED'
  | 'WEAK';

export interface ThoughtAnalysisParams {
  thought: string;
  context?: string;
  isStressTest?: boolean;
}

export interface ThoughtAnalysisResponse {
  thought: string;
  context?: string;
  interpretation: string;
  clarityRating: QualitativeRating;
  evidenceRating: QualitativeRating;
  reasoningRating: QualitativeRating;
  conclusionRating: QualitativeRating;
  assumptions: string[];
  reasoningStrengths: string[];
  reasoningWeaknesses: string[];
  evidenceAssessment: string;
  missingInformation: string[];
  strongestCounterargument: string; // Steelman Counterargument
  alternativePerspective: string;
  whatWouldChangeTheConclusion: string[];
  suggestedQuestions: string[];
  potentialFallacies?: string[];
}

export interface ThoughtHistoryItem {
  id: string;
  thoughtSummary: string;
  timestamp: string;
  clarityRating: QualitativeRating;
  reasoningRating: QualitativeRating;
}
