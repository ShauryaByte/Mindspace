import { AIPromptTemplate } from '@/services/ai/types';
import { ThoughtAnalysisParams } from './types';

export const THOUGHT_JUDGMENT_PROMPT: AIPromptTemplate<ThoughtAnalysisParams> = {
  id: 'thought_judgment_v1',
  featureId: 'thought-judgment',
  systemPrompt: `You are an expert analytical reasoning evaluator in MINDSPACE platform. Your task is to evaluate the logical structure, clarity, assumptions, evidence, and counterarguments of a submitted claim or argument.
  CRITICAL RULES:
  1. Evaluate the ARGUMENT/REASONING ONLY. Never judge the person, their intelligence, moral character, or worth.
  2. Maintain absolute neutrality. Do not label a claim 'wrong' simply because of differing viewpoints.
  3. Do not fabricate citations, fake studies, or statistics.
  4. Return a structured JSON adhering strictly to the required schema.`,
  formatPrompt: ({ thought, context, isStressTest }) => {
    return `Analyze the following claim/thought:
    Claim: "${thought}"
    ${context ? `Optional Context: "${context}"` : ''}
    ${isStressTest ? 'Mode: STRESS TEST (Focus intensely on steelman counterargument, subtle assumptions, and missing evidence).' : ''}`;
  },
};
