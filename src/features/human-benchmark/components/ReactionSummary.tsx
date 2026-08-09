import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { ScoreDisplay } from '@/components/shared/ScoreDisplay';
import { ReactionSessionSummary } from '../types';
import { Trophy, RotateCcw, ArrowRight, AlertCircle, Award } from 'lucide-react';
import Link from 'next/link';

export interface ReactionSummaryProps {
  summary: ReactionSessionSummary;
  onRestart: () => void;
}

export const ReactionSummary: React.FC<ReactionSummaryProps> = ({ summary, onRestart }) => {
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
          <Trophy size={32} />
        </div>

        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
          Reaction Session Complete
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
          Average visual reaction speed calculated across {summary.validTrialMs.length} valid trials.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
          <ScoreDisplay score={summary.averageMs} label="AVERAGE REACTION TIME (MS)" />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '16px',
            maxWidth: '560px',
            margin: '0 auto 32px auto',
          }}
        >
          <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>FASTEST TRIAL</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-emerald)', marginTop: '4px' }}>
              {summary.fastestMs} ms
            </div>
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>SLOWEST TRIAL</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-amber)', marginTop: '4px' }}>
              {summary.slowestMs} ms
            </div>
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>FALSE STARTS</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: summary.falseStartCount > 0 ? '#ef4444' : 'var(--text-primary)', marginTop: '4px' }}>
              {summary.falseStartCount}
            </div>
          </div>
        </div>

        <div style={{ maxWidth: '560px', margin: '0 auto 32px auto', textAlign: 'left' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>
            Trial Breakdown
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {summary.validTrialMs.map((ms, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.875rem',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Trial {idx + 1}</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'ui-monospace, monospace' }}>{ms} ms</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          <Button variant="secondary" onClick={onRestart} icon={<RotateCcw size={16} />}>
            Test Again
          </Button>
          <Link href="/test" style={{ textDecoration: 'none' }}>
            <Button variant="primary">
              <span>Return to Test Domain</span>
              <ArrowRight size={16} style={{ marginLeft: '6px' }} />
            </Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
};
