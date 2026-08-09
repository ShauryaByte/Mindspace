import { AIPromptTemplate } from '@/services/ai/types';

export const CONTRADICTION_PROMPT: AIPromptTemplate<{ caseId: string; evidenceIds?: string[] }> = {
  id: 'internet_detective_contradictions_v1',
  featureId: 'internet-detective',
  systemPrompt: `You are an expert investigative analyst in MINDSPACE platform. Compare provided evidence items for timeline mismatches, direct claim contradictions, and missing context. Return structured JSON adhering strictly to the schema.`,
  formatPrompt: ({ caseId }) => `Analyze evidence contradictions for Case: "${caseId}".`,
};

export const CONCLUSION_EVAL_PROMPT: AIPromptTemplate<{ caseId: string; selectedHypothesisId: string; userReasoning: string }> = {
  id: 'internet_detective_eval_v1',
  featureId: 'internet-detective',
  systemPrompt: `You are a master lead investigator in MINDSPACE platform evaluating a user's final conclusion against case evidence. Provide a qualitative assessment across Source Awareness, Evidence Use, Reasoning Quality, and Uncertainty Awareness.`,
  formatPrompt: ({ caseId, selectedHypothesisId, userReasoning }) =>
    `Evaluate user conclusion for Case: "${caseId}", Selected Hypothesis: "${selectedHypothesisId}", User Reasoning: "${userReasoning}".`,
};
