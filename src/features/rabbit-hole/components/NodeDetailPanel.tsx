import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { KnowledgeNode } from '../types';
import { CYBERSECURITY_GRAPH } from '../data/cybersecurityGraph';
import { ArrowRight, CornerDownRight, Share2, Layers } from 'lucide-react';

export interface NodeDetailPanelProps {
  currentNode: KnowledgeNode;
  discoveredNodeIds: Set<string>;
  onSelectNode: (nodeId: string) => void;
}

export const NodeDetailPanel: React.FC<NodeDetailPanelProps> = ({
  currentNode,
  discoveredNodeIds,
  onSelectNode,
}) => {
  const childNodes = currentNode.childIds
    .map((id) => CYBERSECURITY_GRAPH[id])
    .filter(Boolean);

  const relatedNodes = (currentNode.relatedIds || [])
    .map((id) => CYBERSECURITY_GRAPH[id])
    .filter(Boolean);

  return (
    <GlassCard style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <Badge variant="cyan">{currentNode.category}</Badge>
        <Badge variant="muted">Depth {currentNode.depth}</Badge>
      </div>

      <div>
        <h2 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
          {currentNode.title}
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--accent-cyan)', fontWeight: 500, lineHeight: 1.4 }}>
          {currentNode.shortDescription}
        </p>
      </div>

      <div
        style={{
          background: 'var(--bg-tertiary)',
          padding: '14px 16px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          fontSize: '0.875rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
        }}
      >
        {currentNode.fullExplanation}
      </div>

      {childNodes.length > 0 && (
        <div style={{ marginTop: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>
            <CornerDownRight size={14} style={{ color: 'var(--accent-cyan)' }} />
            <span>Deepen Exploration ({childNodes.length} Connections)</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {childNodes.map((child) => {
              const isAlreadyDiscovered = discoveredNodeIds.has(child.id);
              return (
                <button
                  key={child.id}
                  onClick={() => onSelectNode(child.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    background: isAlreadyDiscovered ? 'rgba(255, 255, 255, 0.03)' : 'rgba(56, 189, 248, 0.08)',
                    border: '1px solid',
                    borderColor: isAlreadyDiscovered ? 'var(--border-subtle)' : 'var(--border-accent)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {child.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {child.shortDescription}
                    </div>
                  </div>
                  <ArrowRight size={16} style={{ color: isAlreadyDiscovered ? 'var(--text-muted)' : 'var(--accent-cyan)', marginLeft: '12px', flexShrink: 0 }} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {relatedNodes.length > 0 && (
        <div style={{ marginTop: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>
            <Share2 size={14} style={{ color: 'var(--accent-violet)' }} />
            <span>Cross-Domain Concept Links</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {relatedNodes.map((rel) => (
              <button
                key={rel.id}
                onClick={() => onSelectNode(rel.id)}
                style={{
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-pill)',
                  padding: '6px 12px',
                  color: 'var(--text-secondary)',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                {rel.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
};
