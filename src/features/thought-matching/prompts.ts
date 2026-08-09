import { AIPromptTemplate } from '@/services/ai/types';
import { ThoughtMatchingParams } from './types';

export const THOUGHT_MATCHING_PROMPT: AIPromptTemplate<ThoughtMatchingParams> = {
  id: 'thought_matching_v1',
  featureId: 'thought-matching',
  systemPrompt: `You are an expert analytical idea comparison engine in MINDSPACE platform. Your task is to compare TWO submitted thoughts/arguments and evaluate how the IDEAS relate.
  CRITICAL RULES:
  1. Compare IDEAS ONLY. Do NOT judge or compare the people, their personalities, or their personal compatibility.
  2. Use qualitative relationship categories: STRONGLY_ALIGNED, MOSTLY_ALIGNED, PARTIALLY_ALIGNED, MIXED, MOSTLY_DIVERGENT, STRONGLY_DIVERGENT. Do NOT generate compatibility percentage scores.
  3. Analyze areas of agreement, disagreement, shared assumptions, differing assumptions, convergence conditions, and divergence conditions.
  4. Return a structured JSON adhering strictly to the required schema.`,
  formatPrompt: ({ thoughtA, contextA, thoughtB, contextB }) => {
    return `Compare the following two claims:
    THOUGHT A: "${thoughtA}" ${contextA ? `(Context A: "${contextA}")` : ''}
    THOUGHT B: "${thoughtB}" ${contextB ? `(Context B: "${contextB}")` : ''}`;
  },
};
