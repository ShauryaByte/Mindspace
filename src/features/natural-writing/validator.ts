import { NaturalWritingResponse, WritingMode, ComplexityLevel } from './types';

/**
 * Validates raw AI JSON payload against the NaturalWritingResponse contract
 */
export function validateNaturalWritingResponse(data: unknown): NaturalWritingResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: Expected an object');
  }

  const obj = data as Record<string, unknown>;

  if (typeof obj.rewrittenText !== 'string' || !obj.rewrittenText.trim()) {
    throw new Error('Invalid AI response: Missing rewrittenText string');
  }

  const mode: WritingMode =
    obj.mode === 'GRAMMAR' || obj.mode === 'NATURALIZE' ? (obj.mode as WritingMode) : 'NATURALIZE';

  const rawComp = Number(obj.complexity);
  const complexity: ComplexityLevel =
    rawComp >= 1 && rawComp <= 5 ? (rawComp as ComplexityLevel) : 3;

  return {
    originalText: String(obj.originalText || ''),
    mode,
    complexity,
    title: String(obj.title || (mode === 'GRAMMAR' ? 'Grammar Correction' : 'Natural Writing Refinement')),
    rewrittenText: String(obj.rewrittenText).trim(),
    summaryOfChanges: String(obj.summaryOfChanges || 'Refined text clarity, flow, and expression.'),
    keyImprovements: Array.isArray(obj.keyImprovements) ? obj.keyImprovements.map(String) : [],
    changes: Array.isArray(obj.changes)
      ? obj.changes.map((item) => {
          const c = item as Record<string, unknown>;
          return {
            type: String(c?.type || 'Refinement'),
            description: String(c?.description || 'Text adjustment'),
          };
        })
      : [],
  };
}
