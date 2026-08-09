/**
 * What If? Feature Types & Interfaces
 */

export type UncertaintyLevel = 'HIGHLY_PLAUSIBLE' | 'PLAUSIBLE' | 'UNCERTAIN' | 'HIGHLY_SPECULATIVE';

export interface ConsequenceItem {
  id: string;
  title: string;
  explanation: string;
  uncertainty: UncertaintyLevel;
  downstreamEffects?: string[];
}

export interface AlternativeBranch {
  id: string;
  branchTitle: string;
  premise: string;
  keyConsequence: string;
}

export interface ScenarioAnalysisParams {
  scenario: string;
  context?: string;
  exploredBranchId?: string;
}

export interface ScenarioAnalysisResponse {
  scenario: string;
  context?: string;
  category: 'SCIENTIFIC' | 'TECHNOLOGICAL' | 'ECONOMIC' | 'SOCIAL' | 'PERSONAL' | 'CYBERSECURITY' | 'EVERYDAY' | 'HISTORICAL';
  interpretation: string;
  assumptions: string[];
  immediateEffects: ConsequenceItem[]; // First-order consequences
  secondOrderEffects: ConsequenceItem[]; // Second-order consequences
  tradeoffs: string[];
  uncertainties: string[];
  alternativeBranches: AlternativeBranch[];
  keyTakeaway: string;
  followUpQuestions: string[];
}

export interface WhatIfSessionSummary {
  scenario: string;
  totalConsequencesExplored: number;
  branchesVisitedCount: number;
  depthReached: number;
  keyTakeaway: string;
  completedAt: string;
}
