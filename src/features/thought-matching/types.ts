/**
 * Thought Matching Feature Types & Interfaces
 */

export type RelationshipCategory =
  | 'STRONGLY_ALIGNED'
  | 'MOSTLY_ALIGNED'
  | 'PARTIALLY_ALIGNED'
  | 'MIXED'
  | 'MOSTLY_DIVERGENT'
  | 'STRONGLY_DIVERGENT';

export interface ThoughtMatchingParams {
  thoughtA: string;
  contextA?: string;
  thoughtB: string;
  contextB?: string;
}

export interface ThoughtComparisonResponse {
  thoughtA: string;
  contextA?: string;
  thoughtB: string;
  contextB?: string;
  neutralInterpretationA: string;
  neutralInterpretationB: string;
  relationshipCategory: RelationshipCategory;
  strongestSimilarity: string;
  strongestDifference: string;
  areasOfAgreement: string[];
  areasOfDisagreement: string[];
  sharedAssumptions: string[];
  differingAssumptions: { premiseA: string; premiseB: string }[];
  reasoningSimilarities: string[];
  reasoningDifferences: string[];
  sharedPriorities: string[];
  differingPriorities: { priorityA: string; priorityB: string }[];
  convergenceConditions: string[];
  divergenceConditions: string[];
  reflectionQuestions: string[];
}

export interface ThoughtMatchingSessionSummary {
  thoughtA: string;
  thoughtB: string;
  relationshipCategory: RelationshipCategory;
  strongestSimilarity: string;
  strongestDifference: string;
  completedAt: string;
}
