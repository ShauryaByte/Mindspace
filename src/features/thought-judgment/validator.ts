import { ThoughtAnalysisResponse, QualitativeRating } from './types';

/**
 * Validates raw AI JSON payload against the ThoughtAnalysisResponse contract
 */
export function validateThoughtAnalysisResponse(data: unknown): ThoughtAnalysisResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: Expected an object');
  }

  const obj = data as Record<string, unknown>;

  if (typeof obj.thought !== 'string' || !obj.thought) {
    throw new Error('Invalid AI response: Missing thought string');
  }
  if (typeof obj.interpretation !== 'string' || !obj.interpretation) {
    throw new Error('Invalid AI response: Missing interpretation string');
  }
  if (!Array.isArray(obj.assumptions)) {
    throw new Error('Invalid AI response: Missing assumptions array');
  }
  if (!Array.isArray(obj.reasoningStrengths)) {
    throw new Error('Invalid AI response: Missing reasoningStrengths array');
  }
  if (!Array.isArray(obj.reasoningWeaknesses)) {
    throw new Error('Invalid AI response: Missing reasoningWeaknesses array');
  }

  return {
    thought: String(obj.thought),
    context: obj.context ? String(obj.context) : undefined,
    interpretation: String(obj.interpretation),
    clarityRating: (obj.clarityRating as QualitativeRating) || 'MODERATE',
    evidenceRating: (obj.evidenceRating as QualitativeRating) || 'LIMITED',
    reasoningRating: (obj.reasoningRating as QualitativeRating) || 'COHERENT',
    conclusionRating: (obj.conclusionRating as QualitativeRating) || 'MODERATE',
    assumptions: obj.assumptions.map(String),
    reasoningStrengths: obj.reasoningStrengths.map(String),
    reasoningWeaknesses: obj.reasoningWeaknesses.map(String),
    evidenceAssessment: String(obj.evidenceAssessment || 'Analysis of available evidence.'),
    missingInformation: Array.isArray(obj.missingInformation) ? obj.missingInformation.map(String) : [],
    strongestCounterargument: String(obj.strongestCounterargument || 'A reasonable counterargument.'),
    alternativePerspective: String(obj.alternativePerspective || 'An alternative perspective.'),
    whatWouldChangeTheConclusion: Array.isArray(obj.whatWouldChangeTheConclusion)
      ? obj.whatWouldChangeTheConclusion.map(String)
      : [],
    suggestedQuestions: Array.isArray(obj.suggestedQuestions) ? obj.suggestedQuestions.map(String) : [],
    potentialFallacies: Array.isArray(obj.potentialFallacies) ? obj.potentialFallacies.map(String) : undefined,
  };
}
