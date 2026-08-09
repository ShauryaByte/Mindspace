import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { ExplorationSessionSummary } from '../types';
import { CYBERSECURITY_GRAPH } from '../data/cybersecurityGraph';
import { Compass, RotateCcw, ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export interface ExplorationSummaryProps {
  summary: ExplorationSessionSummary;
  onRestart: () => void;
}

export const ExplorationSummary: React.FC<ExplorationSummaryProps> = ({
  summary,
  onRestart,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <GlassCard style={{ textAlign: 'center', padding: '36px 24px' }}>
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(56, 189, 248, 0.12)',
            color: 'var(--accent-cyan)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
          }}
        >
          <Compass size={32} />
        </div>

        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
          Rabbit Hole Exploration Complete
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
          Summary of concepts discovered across the Cybersecurity knowledge network.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '16px',
            maxWidth: '600px',
            margin: '0 auto 32px auto',
          }}
        >
          <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>MAX DEPTH REACHED</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-cyan)', fontFamily: 'ui-monospace, monospace', marginTop: '4px' }}>
              Depth 0{summary.maxDepthReached}
            </div>
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>CONCEPTS DISCOVERED</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-violet)', fontFamily: 'ui-monospace, monospace', marginTop: '4px' }}>
              {summary.totalDiscoveredCount} / {Object.keys(CYBERSECURITY_GRAPH).length}
            </div>
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>VISITED STEPS</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-emerald)', fontFamily: 'ui-monospace, monospace', marginTop: '4px' }}>
              {summary.totalVisitedCount} Nodes
            </div>
          </div>
        </div>

        {/* Exploration Trail */}
        <div style={{ maxWidth: '640px', margin: '0 auto 32px auto', textAlign: 'left' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>
            Exploration Path Trail
          </h4>
          <div
            style={{
              padding: '12px 16px',
              background: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px',
              alignItems: 'center',
              fontSize: '0.8125rem',
            }}
          >
            {summary.pathTitles.map((title, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <ChevronRight size={12} style={{ color: 'var(--text-muted)' }} />}
                <span style={{ color: idx === summary.pathTitles.length - 1 ? 'var(--accent-cyan)' : 'var(--text-secondary)', fontWeight: idx === summary.pathTitles.length - 1 ? 600 : 400 }}>
                  {title}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Discovered Knowledge Map */}
        <div style={{ maxWidth: '640px', margin: '0 auto 32px auto', textAlign: 'left' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>
            Discovered Concept Map ({summary.discoveredNodeIds.length} Nodes)
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {summary.discoveredNodeIds.map((id) => {
              const node = CYBERSECURITY_GRAPH[id];
              return (
                <div
                  key={id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    background: 'rgba(56, 189, 248, 0.08)',
                    border: '1px solid var(--border-accent)',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.75rem',
                    color: 'var(--text-primary)',
                  }}
                >
                  <CheckCircle2 size={12} style={{ color: 'var(--accent-cyan)' }} />
                  <span>{node?.title || id}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          <Button variant="secondary" onClick={onRestart} icon={<RotateCcw size={16} />}>
            Explore Again
          </Button>
          <Link href="/explore" style={{ textDecoration: 'none' }}>
            <Button variant="primary">
              <span>Return to Explore Domain</span>
              <ArrowRight size={16} style={{ marginLeft: '6px' }} />
            </Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
};
