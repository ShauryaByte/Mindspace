import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { CYBERSECURITY_GRAPH } from '../data/cybersecurityGraph';

export interface ExplorationBreadcrumbProps {
  pathNodeIds: string[];
  onNavigateToNode: (nodeId: string, indexInPath: number) => void;
}

export const ExplorationBreadcrumb: React.FC<ExplorationBreadcrumbProps> = ({
  pathNodeIds,
  onNavigateToNode,
}) => {
  return (
    <nav
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap',
        fontSize: '0.8125rem',
        padding: '10px 14px',
        background: 'var(--bg-tertiary)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        marginBottom: '20px',
      }}
    >
      <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginRight: '6px' }}>
        PATH:
      </span>

      {pathNodeIds.map((nodeId, idx) => {
        const node = CYBERSECURITY_GRAPH[nodeId];
        const isLast = idx === pathNodeIds.length - 1;
        const title = node?.title || nodeId;

        return (
          <React.Fragment key={idx}>
            {idx > 0 && <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />}
            <button
              onClick={() => onNavigateToNode(nodeId, idx)}
              style={{
                background: 'transparent',
                border: 'none',
                color: isLast ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                fontWeight: isLast ? 700 : 500,
                cursor: isLast ? 'default' : 'pointer',
                padding: '2px 6px',
                borderRadius: 'var(--radius-sm)',
                transition: 'all var(--transition-fast)',
              }}
            >
              {idx === 0 ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Home size={12} />
                  {title}
                </span>
              ) : (
                title
              )}
            </button>
          </React.Fragment>
        );
      })}
    </nav>
  );
};
