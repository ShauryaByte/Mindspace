import { ContradictionAnalysisResponse, FinalEvaluationResponse, QualitativeRating } from './types';

/**
 * Validates raw AI JSON payload for Contradiction Analysis
 */
export function validateContradictionResponse(data: unknown): ContradictionAnalysisResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: Expected an object');
  }

  const obj = data as Record<string, unknown>;

  return {
    caseId: String(obj.caseId || 'case_01'),
    conflictingPairs: Array.isArray(obj.conflictingPairs)
      ? obj.conflictingPairs.map((item: any) => ({
          evidenceIdA: String(item?.evidenceIdA || 'ev_01'),
          evidenceIdB: String(item?.evidenceIdB || 'ev_02'),
          conflictType: item?.conflictType || 'DIRECT_CLAIM_CONTRADICTION',
          explanation: String(item?.explanation || 'Conflict identified between sources.'),
        }))
      : [],
    analysisSummary: String(obj.analysisSummary || 'Contradiction analysis completed.'),
  };
}

/**
 * Validates raw AI JSON payload for Final Conclusion Evaluation
 */
export function validateFinalEvaluationResponse(data: unknown): FinalEvaluationResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: Expected an object');
  }

  const obj = data as Record<string, unknown>;
  const qa = (obj.qualitativeAssessment || {}) as Record<string, unknown>;

  const parseRating = (val: unknown): QualitativeRating =>
    val === 'STRONG' || val === 'NEEDS_WORK' ? (val as QualitativeRating) : 'MIXED';

  return {
    caseId: String(obj.caseId || 'case_01'),
    selectedHypothesisId: String(obj.selectedHypothesisId || 'hyp_a'),
    userReasoning: String(obj.userReasoning || ''),
    qualitativeAssessment: {
      sourceAwareness: parseRating(qa.sourceAwareness),
      evidenceUse: parseRating(qa.evidenceUse),
      reasoningQuality: parseRating(qa.reasoningQuality),
      uncertaintyAwareness: parseRating(qa.uncertaintyAwareness),
    },
    whatYouGotRight: Array.isArray(obj.whatYouGotRight) ? obj.whatYouGotRight.map(String) : [],
    whatYouMissed: Array.isArray(obj.whatYouMissed) ? obj.whatYouMissed.map(String) : [],
    strongestEvidenceUsed: String(obj.strongestEvidenceUsed || 'Primary official sources.'),
    weakestAssumption: String(obj.weakestAssumption || 'Unverified initial reports.'),
    remainingUncertainty: String(obj.remainingUncertainty || 'Specific actor identities.'),
  };
}
