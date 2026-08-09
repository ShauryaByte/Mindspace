import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { ExplanationResponseData, ComplexityLevel } from '../types';
import { Lightbulb, CheckCircle, AlertTriangle, ArrowRight, ShieldAlert, Sparkles, HelpCircle } from 'lucide-react';

export interface ExplanationViewProps {
  data: ExplanationResponseData;
  onGoDeeper?: (nextLevel: ComplexityLevel) => void;
  onExploreFollowUp?: (questionTopic: string) => void;
  isLoading?: boolean;
}

const NEXT_LEVEL_MAP: Record<ComplexityLevel, ComplexityLevel | null> = {
  KID: 'BEGINNER',
  BEGINNER: 'INTERMEDIATE',
  INTERMEDIATE: 'ADVANCED',
  ADVANCED: 'EXPERT',
  EXPERT: null,
};

export const ExplanationView: React.FC<ExplanationViewProps> = ({
  data,
  onGoDeeper,
  onExploreFollowUp,
  isLoading = false,
}) => {
  const nextLevel = NEXT_LEVEL_MAP[data.requestedLevel];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <Badge variant="cyan">{data.requestedLevel} LEVEL EXPLANATION</Badge>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ShieldAlert size={12} style={{ color: 'var(--accent-amber)' }} />
            <span>AI-generated explanation — verify important information</span>
          </div>
        </div>

        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
          {data.title}
        </h2>

        <p style={{ fontSize: '1rem', color: 'var(--text-primary)', lineHeight: 1.6, marginBottom: '20px' }}>
          {data.shortExplanation}
        </p>

        {/* Intuitive Analogy Box */}
        {data.analogy && (
          <div
            style={{
              background: 'rgba(168, 85, 247, 0.08)',
              border: '1px solid var(--border-accent)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              marginBottom: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-violet)', textTransform: 'uppercase', marginBottom: '6px' }}>
              <Lightbulb size={16} />
              <span>Intuitive Analogy</span>
            </div>
            <p style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', lineHeight: 1.5, fontStyle: 'italic' }}>
              "{data.analogy}"
            </p>
          </div>
        )}

        {/* Key Ideas List */}
        {data.keyPoints && data.keyPoints.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>
              Key Concepts & Breakdown
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.keyPoints.map((point, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                  }}
                >
                  <CheckCircle size={16} style={{ color: 'var(--accent-cyan)', marginTop: '2px', flexShrink: 0 }} />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Concrete Example */}
        {data.example && (
          <div style={{ background: 'var(--bg-tertiary)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', marginBottom: '20px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
              Real-World Example
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {data.example}
            </p>
          </div>
        )}

        {/* Common Misconception */}
        {data.commonMisconception && (
          <div style={{ background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: 'var(--radius-md)', padding: '14px 16px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '4px' }}>
              <AlertTriangle size={14} />
              <span>Common Misconception</span>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {data.commonMisconception}
            </p>
          </div>
        )}

        {/* Follow-up Question Chip */}
        {data.deeperQuestion && onExploreFollowUp && (
          <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
              <HelpCircle size={14} style={{ color: 'var(--accent-cyan)' }} />
              <span>Suggested Next Exploration</span>
            </div>
            <button
              onClick={() => onExploreFollowUp(data.deeperQuestion!)}
              disabled={isLoading}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                padding: '12px 16px',
                background: 'rgba(56, 189, 248, 0.06)',
                border: '1px solid var(--border-accent)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
                fontSize: '0.875rem',
                fontWeight: 500,
                textAlign: 'left',
                cursor: isLoading ? 'not-allowed' : 'pointer',
              }}
            >
              <span>{data.deeperQuestion}</span>
              <Sparkles size={16} style={{ color: 'var(--accent-cyan)', marginLeft: '12px', flexShrink: 0 }} />
            </button>
          </div>
        )}

        {/* Go Deeper Action */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
          {nextLevel && onGoDeeper ? (
            <Button
              variant="primary"
              onClick={() => onGoDeeper(nextLevel)}
              disabled={isLoading}
            >
              <span>Go Deeper (Advance to {nextLevel})</span>
              <ArrowRight size={16} style={{ marginLeft: '6px' }} />
            </Button>
          ) : (
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Maximum technical complexity level reached (EXPERT)
            </span>
          )}
        </div>
      </GlassCard>
    </div>
  );
};
