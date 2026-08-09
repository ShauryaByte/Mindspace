/**
 * Rabbit Hole Feature Types & Knowledge Node Definitions
 */

export type NodeCategory = 'CORE' | 'NETWORKING' | 'THREATS' | 'DEFENSE' | 'IDENTITY';

export interface KnowledgeNode {
  id: string;
  title: string;
  shortDescription: string;
  fullExplanation: string;
  category: NodeCategory;
  depth: number;
  parentId?: string;
  childIds: string[];
  relatedIds?: string[];
  iconName?: string;
}

export interface ExplorationSessionSummary {
  maxDepthReached: number;
  totalDiscoveredCount: number;
  totalVisitedCount: number;
  explorationPath: string[]; // Node IDs sequence
  pathTitles: string[]; // Node titles sequence
  discoveredNodeIds: string[];
  completedAt: string;
}
