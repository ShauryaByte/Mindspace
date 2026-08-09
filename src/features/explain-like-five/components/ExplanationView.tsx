import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Accordion } from '@/components/shared/Accordion';
import { ExplanationResponseData, ComplexityLevel } from '../types';
import { Lightbulb, BookOpen, HelpCircle, ArrowRight, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';

export interface ExplanationViewProps {
  data: ExplanationResponseData;
  onGoDeeper?: (nextLevel: ComplexityLevel) => void;
  onExploreFollowUp?: (questionText: string) => void;
  isLoading?: boolean;
}

const LEVEL_NEXT: Record<ComplexityLevel, ComplexityLevel | null> = {
  KID: 'BEGINNER',
  BEGINNER: 'INTERMEDIATE',
  INTERMEDIATE: 'ADVANCED',
  ADVANCED: 'EXPERT',
  EXPERT: null,
};

const LEVEL_BADGE_VARIANT: Record<ComplexityLevel, 'cyan' | 'emerald' | 'amber' | 'violet'> = {
  KID: 'cyan',
  BEGINNER: 'cyan',
  INTERMEDIATE: 'emerald',
  ADVANCED: 'amber',
  EXPERT: 'violet',
};

export const ExplanationView: React.FC<ExplanationViewProps> = ({
  data,
  onGoDeeper,
  onExploreFollowUp,
  isLoading = false,
}) => {
  const nextLevel = LEVEL_NEXT[data.requestedLevel];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 1: HERO CONCEPT PRESENTATION                             */}
      {/* ───────────────────────────────────────────────────────────── */}
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <Badge variant={LEVEL_BADGE_VARIANT[data.requestedLevel]}>
            {data.requestedLevel} LEVEL
          </Badge>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Concept: {data.topic}
          </div>
        </div>

        <h2 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
          {data.title}
        </h2>

        {/* Short Core Explanation */}
        <p style={{ fontSize: '1rem', color: 'var(--text-primary)', lineHeight: 1.6, marginBottom: '16px' }}>
          {data.shortExplanation}
        </p>

        {/* Primary Analogy Banner */}
        {data.analogy && (
          <div style={{ background: 'rgba(56, 189, 248, 0.05)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-accent)', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '6px' }}>
              <Lightbulb size={16} />
              <span>Intuitive Analogy</span>
            </div>
            <p style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', lineHeight: 1.5, fontStyle: 'italic' }}>
              "{data.analogy}"
            </p>
          </div>
        )}

        {/* Concrete Example */}
        {data.example && (
          <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '4px' }}>
              Practical Example
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {data.example}
            </p>
          </div>
        )}
      </GlassCard>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 2 & 3: PROGRESSIVE DISCLOSURE (Takeaways & Myths)         */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {data.keyPoints && data.keyPoints.length > 0 && (
          <Accordion
            title="Key Takeaways & Architecture"
            subtitle={`${data.keyPoints.length} core points`}
            badge={<BookOpen size={16} style={{ color: 'var(--accent-cyan)' }} />}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.keyPoints.map((point, idx) => (
                <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
                  <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>•</span>
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </Accordion>
        )}

        {data.commonMisconception && (
          <Accordion
            title="Common Myth & Misconception"
            subtitle="Frequent misunderstanding"
            badge={<AlertTriangle size={16} style={{ color: 'var(--accent-amber)' }} />}
          >
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {data.commonMisconception}
            </p>
          </Accordion>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 4: DEEP DIVE ACTION BAR                                  */}
      {/* ───────────────────────────────────────────────────────────── */}
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            {data.deeperQuestion && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                  <HelpCircle size={15} style={{ color: 'var(--accent-cyan)' }} />
                  <span>Deeper Curiosity</span>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  "{data.deeperQuestion}"
                </p>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {data.deeperQuestion && onExploreFollowUp && (
              <Button
                variant="secondary"
                onClick={() => onExploreFollowUp(data.deeperQuestion!)}
                disabled={isLoading}
              >
                Explore This Question
              </Button>
            )}

            {nextLevel && onGoDeeper && (
              <Button
                variant="primary"
                onClick={() => onGoDeeper(nextLevel)}
                disabled={isLoading}
                icon={<ArrowRight size={16} />}
              >
                Go Deeper ({nextLevel})
              </Button>
            )}
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
