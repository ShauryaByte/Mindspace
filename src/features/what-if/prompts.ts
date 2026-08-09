import { AIPromptTemplate } from '@/services/ai/types';
import { ScenarioAnalysisParams } from './types';

export const WHAT_IF_PROMPT: AIPromptTemplate<ScenarioAnalysisParams> = {
  id: 'what_if_v1',
  featureId: 'what-if',
  systemPrompt: `You are an expert hypothetical reasoning engine in MINDSPACE platform. Your task is to analyze hypothetical scenarios, exploring first-order consequences, second-order effects, trade-offs, uncertainties, and alternative outcome branches.
  CRITICAL RULES:
  1. Clearly distinguish POSSIBLE from PROBABLE from CERTAIN. Never claim to predict the future with absolute certainty.
  2. Use qualitative uncertainty categories: HIGHLY_PLAUSIBLE, PLAUSIBLE, UNCERTAIN, HIGHLY_SPECULATIVE. Do not invent fake numerical probabilities.
  3. Return a structured JSON adhering strictly to the required schema.`,
  formatPrompt: ({ scenario, context, exploredBranchId }) => {
    return `Analyze the following hypothetical scenario:
    Hypothetical: "${scenario}"
    ${context ? `Starting Conditions / Context: "${context}"` : ''}
    ${exploredBranchId ? `Branch Exploration Target: "${exploredBranchId}"` : ''}`;
  },
};
