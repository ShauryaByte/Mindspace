/**
 * Explain It Like I'm Five Feature Types & Interfaces
 */

export type ComplexityLevel = 'KID' | 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';

export interface ExplanationRequestParams {
  topic: string;
  level: ComplexityLevel;
}

export interface ExplanationResponseData {
  topic: string;
  requestedLevel: ComplexityLevel;
  title: string;
  shortExplanation: string;
  analogy?: string;
  keyPoints: string[];
  example: string;
  commonMisconception?: string;
  deeperQuestion?: string;
}

export interface ExplanationHistoryItem {
  id: string;
  topic: string;
  level: ComplexityLevel;
  title: string;
  timestamp: string;
}
