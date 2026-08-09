import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { ScoreDisplay } from '@/components/shared/ScoreDisplay';
import { GenericResult } from '@/types/framework';
import { Trophy, RotateCcw, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export interface ExperienceResultProps {
  result: GenericResult;
  onRetry?: () => void;
}

export const ExperienceResultView: React.FC<ExperienceResultProps> = ({
  result,
  onRetry,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <GlassCard style={{ textAlign: 'center', padding: '36px 24px' }}>
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'rgba(56, 189, 248, 0.12)',
            color: 'var(--accent-cyan)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
          }}
        >
          <Trophy size={28} />
        </div>

        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
          Experience Completed
        </h2>

        {result.verdict && (
          <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', maxWidth: '540px', margin: '0 auto 24px auto', lineHeight: 1.6 }}>
            {result.verdict}
          </p>
        )}

        {result.score?.rawScore !== undefined && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
            <ScoreDisplay score={result.score.rawScore} label="FINAL SCORE" />
          </div>
        )}

        {result.metrics && Object.keys(result.metrics).length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', maxWidth: '480px', margin: '0 auto 24px auto' }}>
            {Object.entries(result.metrics).map(([key, val]) => (
              <div key={key} style={{ background: 'var(--bg-tertiary)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{key}</div>
                <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>{val}</div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          {onRetry && (
            <Button variant="secondary" onClick={onRetry} icon={<RotateCcw size={16} />}>
              Try Again
            </Button>
          )}
          <Link href="/" style={{ textDecoration: 'none' }}>
            <Button variant="primary">
              <span>Return to Platform Central</span>
              <ArrowRight size={16} style={{ marginLeft: '6px' }} />
            </Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
};
