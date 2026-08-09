/**
 * Natural Writing Feature Types & Interfaces
 */

export type WritingMode = 'GRAMMAR' | 'NATURALIZE';

export type ComplexityLevel = 1 | 2 | 3 | 4 | 5;

export interface NaturalWritingParams {
  text: string;
  mode: WritingMode;
  complexity: ComplexityLevel;
}

export interface WritingChangeItem {
  type: string;
  description: string;
}

export interface NaturalWritingResponse {
  originalText: string;
  mode: WritingMode;
  complexity: ComplexityLevel;
  title: string;
  rewrittenText: string;
  summaryOfChanges: string;
  keyImprovements: string[];
  changes?: WritingChangeItem[];
}
