'use client';

import React, { useState, useCallback } from 'react';
import { ExperienceContract } from '@/types/framework';
import { RabbitHoleIntro } from './components/RabbitHoleIntro';
import { KnowledgeGraphView } from './components/KnowledgeGraphView';
import { ExplorationSummary } from './components/ExplorationSummary';
import { ExplorationSessionSummary } from './types';
import { CYBERSECURITY_GRAPH, ROOT_NODE_ID } from './data/cybersecurityGraph';
import { historyService } from '@/services/history/historyService';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';

export interface RabbitHoleViewProps {
  experience: ExperienceContract;
}

export const RabbitHoleView: React.FC<RabbitHoleViewProps> = ({ experience }) => {
  const [featureState, setFeatureState] = useState<'INTRO' | 'EXPLORING' | 'SUMMARY'>('INTRO');

  // Exploration Session State
  const [currentNodeId, setCurrentNodeId] = useState<string>(ROOT_NODE_ID);
  const [discoveredNodeIds, setDiscoveredNodeIds] = useState<Set<string>>(new Set([ROOT_NODE_ID]));
  const [visitedPathNodeIds, setVisitedPathNodeIds] = useState<string[]>([ROOT_NODE_ID]);
  const [maxDepthReached, setMaxDepthReached] = useState<number>(0);
  const [lastSummary, setLastSummary] = useState<ExplorationSessionSummary | null>(null);

  const startFreshSession = useCallback(() => {
    setCurrentNodeId(ROOT_NODE_ID);
    setDiscoveredNodeIds(new Set([ROOT_NODE_ID]));
    setVisitedPathNodeIds([ROOT_NODE_ID]);
    setMaxDepthReached(0);
    setLastSummary(null);
    setFeatureState('EXPLORING');
  }, []);

  const handleSelectNode = useCallback((nodeId: string) => {
    const targetNode = CYBERSECURITY_GRAPH[nodeId];
    if (!targetNode) return;

    setCurrentNodeId(nodeId);
    setDiscoveredNodeIds((prev) => new Set([...prev, nodeId]));
    setVisitedPathNodeIds((prev) => [...prev, nodeId]);
    setMaxDepthReached((prev) => Math.max(prev, targetNode.depth));
  }, []);

  const handleNavigateBreadcrumb = useCallback((nodeId: string, indexInPath: number) => {
    const targetNode = CYBERSECURITY_GRAPH[nodeId];
    if (!targetNode) return;

    setCurrentNodeId(nodeId);
    // Truncate path up to index, but keep already discovered nodes intact!
    setVisitedPathNodeIds((prev) => prev.slice(0, indexInPath + 1));
  }, []);

  const handleFinishExploration = useCallback(() => {
    const pathTitles = visitedPathNodeIds.map((id) => CYBERSECURITY_GRAPH[id]?.title || id);

    const summary: ExplorationSessionSummary = {
      maxDepthReached,
      totalDiscoveredCount: discoveredNodeIds.size,
      totalVisitedCount: visitedPathNodeIds.length,
      explorationPath: visitedPathNodeIds,
      pathTitles,
      discoveredNodeIds: Array.from(discoveredNodeIds),
      completedAt: new Date().toISOString(),
    };

    setLastSummary(summary);

    // Record History Entry via shared HistoryService
    historyService.recordHistoryEntry({
      userId: 'usr_dev_01',
      experienceId: experience.id,
      experienceTitle: experience.title,
      action: `Explored Cybersecurity Knowledge Graph: Reached Depth ${maxDepthReached}, Discovered ${discoveredNodeIds.size} concepts`,
    });

    setFeatureState('SUMMARY');
  }, [experience.id, experience.title, maxDepthReached, discoveredNodeIds, visitedPathNodeIds]);

  const currentNode = CYBERSECURITY_GRAPH[currentNodeId] || CYBERSECURITY_GRAPH[ROOT_NODE_ID];

  return (
    <ExperienceContainer>
      {featureState === 'INTRO' && (
        <RabbitHoleIntro
          experience={experience}
          onStartExploration={startFreshSession}
        />
      )}

      {featureState === 'EXPLORING' && (
        <div>
          <ExperienceHeader
            experience={experience}
            onExit={() => setFeatureState('INTRO')}
          />
          <KnowledgeGraphView
            currentNode={currentNode}
            discoveredNodeIds={discoveredNodeIds}
            visitedPathNodeIds={visitedPathNodeIds}
            maxDepthReached={maxDepthReached}
            onSelectNode={handleSelectNode}
            onNavigateBreadcrumb={handleNavigateBreadcrumb}
            onFinishExploration={handleFinishExploration}
          />
        </div>
      )}

      {featureState === 'SUMMARY' && lastSummary && (
        <div>
          <ExperienceHeader
            experience={experience}
            onExit={() => setFeatureState('INTRO')}
          />
          <ExplorationSummary
            summary={lastSummary}
            onRestart={startFreshSession}
          />
        </div>
      )}
    </ExperienceContainer>
  );
};

export default RabbitHoleView;
