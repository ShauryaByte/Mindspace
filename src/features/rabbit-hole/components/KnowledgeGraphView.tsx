'use client';

import React from 'react';
import clsx from 'clsx';
import { KnowledgeNode } from '../types';
import { CYBERSECURITY_GRAPH } from '../data/cybersecurityGraph';
import { NodeDetailPanel } from './NodeDetailPanel';
import { ExplorationMetricsBar } from './ExplorationMetricsBar';
import { ExplorationBreadcrumb } from './ExplorationBreadcrumb';
import { Compass, CheckCircle2, Lock, ArrowRight } from 'lucide-react';
import styles from './KnowledgeGraphView.module.css';

export interface KnowledgeGraphViewProps {
  currentNode: KnowledgeNode;
  discoveredNodeIds: Set<string>;
  visitedPathNodeIds: string[];
  maxDepthReached: number;
  onSelectNode: (nodeId: string) => void;
  onNavigateBreadcrumb: (nodeId: string, indexInPath: number) => void;
  onFinishExploration: () => void;
}

export const KnowledgeGraphView: React.FC<KnowledgeGraphViewProps> = ({
  currentNode,
  discoveredNodeIds,
  visitedPathNodeIds,
  maxDepthReached,
  onSelectNode,
  onNavigateBreadcrumb,
  onFinishExploration,
}) => {
  // Group nodes by depth levels (0, 1, 2, 3)
  const nodesByDepth: Record<number, KnowledgeNode[]> = { 0: [], 1: [], 2: [], 3: [] };

  Object.values(CYBERSECURITY_GRAPH).forEach((node) => {
    if (nodesByDepth[node.depth]) {
      nodesByDepth[node.depth].push(node);
    }
  });

  return (
    <div>
      <ExplorationMetricsBar
        depth={currentNode.depth}
        discoveredCount={discoveredNodeIds.size}
        visitedCount={visitedPathNodeIds.length}
        onFinishExploration={onFinishExploration}
      />

      <ExplorationBreadcrumb
        pathNodeIds={visitedPathNodeIds}
        onNavigateToNode={onNavigateBreadcrumb}
      />

      <div className={styles.graphGrid}>
        {/* Spatial Knowledge Map Canvas */}
        <div className={styles.canvasContainer}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Spatial Knowledge Graph
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Click any node to explore
            </span>
          </div>

          {[0, 1, 2, 3].map((depthLevel) => {
            const levelNodes = nodesByDepth[depthLevel] || [];
            return (
              <div key={depthLevel} className={styles.depthLevelGroup}>
                <div className={styles.depthHeader}>
                  <span>Depth {depthLevel < 10 ? `0${depthLevel}` : depthLevel}</span>
                  <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
                </div>

                <div className={styles.nodeList}>
                  {levelNodes.map((node) => {
                    const isActive = node.id === currentNode.id;
                    const isDiscovered = discoveredNodeIds.has(node.id);

                    return (
                      <div
                        key={node.id}
                        onClick={() => onSelectNode(node.id)}
                        className={clsx(
                          styles.nodeCard,
                          isActive && styles.activeNode,
                          isDiscovered && !isActive && styles.discoveredNode,
                          !isDiscovered && styles.unvisitedNode
                        )}
                      >
                        {isDiscovered ? (
                          <CheckCircle2 size={14} style={{ color: isActive ? 'var(--accent-cyan)' : 'var(--accent-emerald)' }} />
                        ) : (
                          <Lock size={12} style={{ color: 'var(--text-muted)' }} />
                        )}
                        <span>{node.title}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Node Details & Deepening Action Panel */}
        <NodeDetailPanel
          currentNode={currentNode}
          discoveredNodeIds={discoveredNodeIds}
          onSelectNode={onSelectNode}
        />
      </div>
    </div>
  );
};
