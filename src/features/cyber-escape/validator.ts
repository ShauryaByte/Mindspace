import { HintResponse, FinalEvaluationResponse, QualitativeRating } from './types';

/**
 * Validates raw AI JSON payload for Hint Request
 */
export function validateHintResponse(data: unknown): HintResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: Expected an object');
  }

  const obj = data as Record<string, unknown>;

  return {
    scenarioId: String(obj.scenarioId || 'scen_password_spray_01'),
    remainingHints: Math.max(0, Number(obj.remainingHints ?? 0)),
    hintMessage: String(
      obj.hintMessage || 'Examine Windows Event 4625 logs for anomalous source IP addresses.'
    ),
  };
}

/**
 * Validates raw AI JSON payload for Final Investigation Evaluation
 */
export function validateFinalEvaluationResponse(data: unknown): FinalEvaluationResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: Expected an object');
  }

  const obj = data as Record<string, unknown>;
  const qa = (obj.qualitativeAssessment || {}) as Record<string, unknown>;

  const parseRating = (val: unknown): QualitativeRating =>
    val === 'STRONG' || val === 'NEEDS_WORK' ? (val as QualitativeRating) : 'MIXED';

  const parseVerdict = (val: unknown) => {
    if (val === 'INVESTIGATION_SOUND' || val === 'INVESTIGATION_NEEDS_REVIEW') return val;
    return 'INVESTIGATION_PARTIALLY_SOUND';
  };

  return {
    scenarioId: String(obj.scenarioId || 'scen_password_spray_01'),
    selectedHypothesisId: String(obj.selectedHypothesisId || 'hyp_a'),
    selectedResponseActionId: String(obj.selectedResponseActionId || 'act_isolate'),
    analystNotes: String(obj.analystNotes || ''),
    qualitativeAssessment: {
      triage: parseRating(qa.triage),
      evidenceSelection: parseRating(qa.evidenceSelection),
      correlation: parseRating(qa.correlation),
      responseDecision: parseRating(qa.responseDecision),
      uncertainty: parseRating(qa.uncertainty),
    },
    overallVerdict: parseVerdict(obj.overallVerdict),
    whatYouGotRight: Array.isArray(obj.whatYouGotRight) ? obj.whatYouGotRight.map(String) : [],
    whatYouMissed: Array.isArray(obj.whatYouMissed) ? obj.whatYouMissed.map(String) : [],
    keyInvestigationTakeaway: String(
      obj.keyInvestigationTakeaway || 'Correlate authentication failures with process creation.'
    ),
  };
}
