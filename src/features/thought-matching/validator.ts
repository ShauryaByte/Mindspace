import { ThoughtComparisonResponse, RelationshipCategory } from './types';

/**
 * Validates raw AI JSON payload against the ThoughtComparisonResponse contract
 */
export function validateThoughtComparisonResponse(data: unknown): ThoughtComparisonResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: Expected an object');
  }

  const obj = data as Record<string, unknown>;

  if (typeof obj.thoughtA !== 'string' || !obj.thoughtA) {
    throw new Error('Invalid AI response: Missing thoughtA string');
  }
  if (typeof obj.thoughtB !== 'string' || !obj.thoughtB) {
    throw new Error('Invalid AI response: Missing thoughtB string');
  }
  if (typeof obj.neutralInterpretationA !== 'string' || !obj.neutralInterpretationA) {
    throw new Error('Invalid AI response: Missing neutralInterpretationA string');
  }
  if (typeof obj.neutralInterpretationB !== 'string' || !obj.neutralInterpretationB) {
    throw new Error('Invalid AI response: Missing neutralInterpretationB string');
  }

  const parseDifferingAssumption = (item: any) => ({
    premiseA: String(item?.premiseA || 'Premise A assumption.'),
    premiseB: String(item?.premiseB || 'Premise B assumption.'),
  });

  const parseDifferingPriority = (item: any) => ({
    priorityA: String(item?.priorityA || 'Priority A.'),
    priorityB: String(item?.priorityB || 'Priority B.'),
  });

  return {
    thoughtA: String(obj.thoughtA),
    contextA: obj.contextA ? String(obj.contextA) : undefined,
    thoughtB: String(obj.thoughtB),
    contextB: obj.contextB ? String(obj.contextB) : undefined,
    neutralInterpretationA: String(obj.neutralInterpretationA),
    neutralInterpretationB: String(obj.neutralInterpretationB),
    relationshipCategory: (obj.relationshipCategory as RelationshipCategory) || 'MIXED',
    strongestSimilarity: String(obj.strongestSimilarity || 'Strongest similarity.'),
    strongestDifference: String(obj.strongestDifference || 'Strongest difference.'),
    areasOfAgreement: Array.isArray(obj.areasOfAgreement) ? obj.areasOfAgreement.map(String) : [],
    areasOfDisagreement: Array.isArray(obj.areasOfDisagreement) ? obj.areasOfDisagreement.map(String) : [],
    sharedAssumptions: Array.isArray(obj.sharedAssumptions) ? obj.sharedAssumptions.map(String) : [],
    differingAssumptions: Array.isArray(obj.differingAssumptions)
      ? obj.differingAssumptions.map(parseDifferingAssumption)
      : [],
    reasoningSimilarities: Array.isArray(obj.reasoningSimilarities) ? obj.reasoningSimilarities.map(String) : [],
    reasoningDifferences: Array.isArray(obj.reasoningDifferences) ? obj.reasoningDifferences.map(String) : [],
    sharedPriorities: Array.isArray(obj.sharedPriorities) ? obj.sharedPriorities.map(String) : [],
    differingPriorities: Array.isArray(obj.differingPriorities)
      ? obj.differingPriorities.map(parseDifferingPriority)
      : [],
    convergenceConditions: Array.isArray(obj.convergenceConditions) ? obj.convergenceConditions.map(String) : [],
    divergenceConditions: Array.isArray(obj.divergenceConditions) ? obj.divergenceConditions.map(String) : [],
    reflectionQuestions: Array.isArray(obj.reflectionQuestions) ? obj.reflectionQuestions.map(String) : [],
  };
}
