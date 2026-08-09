import { ExplanationResponseData, ComplexityLevel } from './types';

/**
 * Validates raw AI JSON payload against the ExplanationResponseData contract
 */
export function validateExplanationResponse(data: unknown): ExplanationResponseData {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: Expected an object');
  }

  const obj = data as Record<string, unknown>;

  if (typeof obj.topic !== 'string' || !obj.topic) {
    throw new Error('Invalid AI response: Missing topic string');
  }
  if (typeof obj.title !== 'string' || !obj.title) {
    throw new Error('Invalid AI response: Missing title string');
  }
  if (typeof obj.shortExplanation !== 'string' || !obj.shortExplanation) {
    throw new Error('Invalid AI response: Missing shortExplanation string');
  }
  if (!Array.isArray(obj.keyPoints)) {
    throw new Error('Invalid AI response: Missing keyPoints array');
  }

  return {
    topic: String(obj.topic),
    requestedLevel: (obj.requestedLevel as ComplexityLevel) || 'BEGINNER',
    title: String(obj.title),
    shortExplanation: String(obj.shortExplanation),
    analogy: obj.analogy ? String(obj.analogy) : undefined,
    keyPoints: obj.keyPoints.map(String),
    example: String(obj.example || 'Concrete application example.'),
    commonMisconception: obj.commonMisconception ? String(obj.commonMisconception) : undefined,
    deeperQuestion: obj.deeperQuestion ? String(obj.deeperQuestion) : undefined,
  };
}
