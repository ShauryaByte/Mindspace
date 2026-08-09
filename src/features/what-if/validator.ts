import { ScenarioAnalysisResponse, UncertaintyLevel, ConsequenceItem, AlternativeBranch } from './types';

/**
 * Validates raw AI JSON payload against the ScenarioAnalysisResponse contract
 */
export function validateScenarioAnalysisResponse(data: unknown): ScenarioAnalysisResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: Expected an object');
  }

  const obj = data as Record<string, unknown>;

  if (typeof obj.scenario !== 'string' || !obj.scenario) {
    throw new Error('Invalid AI response: Missing scenario string');
  }
  if (typeof obj.interpretation !== 'string' || !obj.interpretation) {
    throw new Error('Invalid AI response: Missing interpretation string');
  }
  if (!Array.isArray(obj.immediateEffects)) {
    throw new Error('Invalid AI response: Missing immediateEffects array');
  }
  if (!Array.isArray(obj.secondOrderEffects)) {
    throw new Error('Invalid AI response: Missing secondOrderEffects array');
  }

  const parseConsequence = (c: any, index: number): ConsequenceItem => ({
    id: String(c.id || `seq_${index}`),
    title: String(c.title || 'Consequence'),
    explanation: String(c.explanation || 'Explanation of consequence.'),
    uncertainty: (c.uncertainty as UncertaintyLevel) || 'PLAUSIBLE',
    downstreamEffects: Array.isArray(c.downstreamEffects) ? c.downstreamEffects.map(String) : [],
  });

  const parseBranch = (b: any, index: number): AlternativeBranch => ({
    id: String(b.id || `br_${index}`),
    branchTitle: String(b.branchTitle || 'Alternative Branch'),
    premise: String(b.premise || 'Branch premise.'),
    keyConsequence: String(b.keyConsequence || 'Key consequence.'),
  });

  return {
    scenario: String(obj.scenario),
    context: obj.context ? String(obj.context) : undefined,
    category: (obj.category as any) || 'TECHNOLOGICAL',
    interpretation: String(obj.interpretation),
    assumptions: Array.isArray(obj.assumptions) ? obj.assumptions.map(String) : [],
    immediateEffects: obj.immediateEffects.map(parseConsequence),
    secondOrderEffects: obj.secondOrderEffects.map(parseConsequence),
    tradeoffs: Array.isArray(obj.tradeoffs) ? obj.tradeoffs.map(String) : [],
    uncertainties: Array.isArray(obj.uncertainties) ? obj.uncertainties.map(String) : [],
    alternativeBranches: Array.isArray(obj.alternativeBranches) ? obj.alternativeBranches.map(parseBranch) : [],
    keyTakeaway: String(obj.keyTakeaway || 'Key takeaway summary.'),
    followUpQuestions: Array.isArray(obj.followUpQuestions) ? obj.followUpQuestions.map(String) : [],
  };
}
