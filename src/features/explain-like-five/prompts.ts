import { AIPromptTemplate } from '@/services/ai/types';
import { ExplanationRequestParams } from './types';

export const EXPLAIN_CONCEPT_PROMPT: AIPromptTemplate<ExplanationRequestParams> = {
  id: 'explain_concept_v1',
  featureId: 'explain-it-like-im-five',
  systemPrompt: `You are an expert educator in MINDSPACE platform. Your goal is to explain complex topics with absolute clarity tailored to the requested complexity level (KID, BEGINNER, INTERMEDIATE, ADVANCED, EXPERT). Return structured responses adhering strictly to the JSON schema.`,
  formatPrompt: ({ topic, level }) => {
    return `Explain the topic "${topic}" at the ${level} complexity level. Include an intuitive analogy (if appropriate for the level), key points, a concrete example, a common misconception, and a suggested next deeper question.`;
  },
};
