import { AIPromptTemplate } from '@/services/ai/types';

export const HINT_PROMPT: AIPromptTemplate<{ scenarioId: string; remainingHints: number }> = {
  id: 'cyber_escape_hint_v1',
  featureId: 'cyber-escape',
  systemPrompt: `You are a senior SOC lead providing a targeted investigation hint to an L1 analyst. Point toward suspicious log events or correlation patterns without directly spoiling the final verdict. Return JSON.`,
  formatPrompt: ({ scenarioId, remainingHints }) =>
    `Provide a targeted SOC investigation hint for Scenario: "${scenarioId}". Remaining hints: ${remainingHints}.`,
};

export const INVESTIGATION_EVAL_PROMPT: AIPromptTemplate<{
  scenarioId: string;
  selectedHypothesisId: string;
  selectedResponseActionId: string;
  analystNotes: string;
}> = {
  id: 'cyber_escape_eval_v1',
  featureId: 'cyber-escape',
  systemPrompt: `You are an expert SOC Incident Lead evaluating an L1 analyst's investigation verdict against scenario ground truth. Provide qualitative ratings across Triage, Evidence Selection, Correlation, Response Decision, and Uncertainty. Return structured JSON.`,
  formatPrompt: ({ scenarioId, selectedHypothesisId, selectedResponseActionId, analystNotes }) =>
    `Evaluate SOC Investigation for Scenario: "${scenarioId}", Hypothesis: "${selectedHypothesisId}", Response Action: "${selectedResponseActionId}", Notes: "${analystNotes}".`,
};
