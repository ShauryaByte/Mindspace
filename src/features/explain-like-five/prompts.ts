import { AIPromptTemplate } from '@/services/ai/types';
import { ExplanationRequestParams } from './types';

export const EXPLAIN_CONCEPT_PROMPT: AIPromptTemplate<ExplanationRequestParams> = {
  id: 'explain_concept_v1',
  featureId: 'explain-it-like-im-five',
  systemPrompt: `You are an expert educator in MINDSPACE platform. Your goal is to explain complex topics with absolute clarity tailored to the requested complexity level (KID, BEGINNER, INTERMEDIATE, ADVANCED, EXPERT).
  CRITICAL GROUNDING RULES:
  1. Explain ONLY the user's EXACT requested topic. Never substitute a default analogy (such as postal workers or DNS) unless the user specifically asks about DNS or postal services.
  2. Tailor analogies and terminology directly to the requested topic and complexity level.
  3. Keep explanations clear, engaging, concise, and accurate.
  4. Return structured JSON adhering strictly to the required schema:
     {
       "topic": "string",
       "requestedLevel": "KID | BEGINNER | INTERMEDIATE | ADVANCED | EXPERT",
       "title": "string",
       "shortExplanation": "string",
       "analogy": "string",
       "keyPoints": ["string"],
       "example": "string",
       "commonMisconception": "string",
       "deeperQuestion": "string"
     }`,
  formatPrompt: ({ topic, level }) => {
    return `Explain the topic "${topic}" at the ${level} complexity level. Include an intuitive analogy tailored specifically to "${topic}", key points, a concrete example, a common misconception, and a suggested next deeper question.`;
  },
};
