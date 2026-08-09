import React from 'react';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Compass, CheckCircle2, Navigation, LogOut } from 'lucide-react';

export interface ExplorationMetricsBarProps {
  depth: number;
  discoveredCount: number;
  visitedCount: number;
  onFinishExploration: () => void;
}

export const ExplorationMetricsBar: React.FC<ExplorationMetricsBarProps> = ({
  depth,
  discoveredCount,
  visitedCount,
  onFinishExploration,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 20px',
        background: 'var(--bg-glass-card)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '16px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Compass size={18} style={{ color: 'var(--accent-cyan)' }} />
          <div>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', display: 'block' }}>
              RABBIT HOLE DEPTH
            </span>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-cyan)', fontFamily: 'ui-monospace, monospace' }}>
              {depth < 10 ? `0${depth}` : depth}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={18} style={{ color: 'var(--accent-violet)' }} />
          <div>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', display: 'block' }}>
              DISCOVERED
            </span>
            <span style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {discoveredCount} Concepts
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Navigation size={18} style={{ color: 'var(--accent-emerald)' }} />
          <div>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', display: 'block' }}>
              VISITED STEPS
            </span>
            <span style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {visitedCount} Nodes
            </span>
          </div>
        </div>
      </div>

      <Button variant="secondary" size="sm" onClick={onFinishExploration} icon={<LogOut size={14} />}>
        Finish Exploration
      </Button>
    </div>
  );
};
