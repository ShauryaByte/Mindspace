import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Accordion } from '@/components/shared/Accordion';
import { ThoughtComparisonResponse, RelationshipCategory } from '../types';
import { CheckCircle2, XCircle, RotateCcw, HelpCircle, Layers, Sliders } from 'lucide-react';

export interface ThoughtMatchingAnalysisViewProps {
  data: ThoughtComparisonResponse;
  onFinishComparison?: () => void;
  onRestartComparison?: () => void;
  isLoading?: boolean;
}

const CATEGORY_BADGE_VARIANT: Record<RelationshipCategory, 'emerald' | 'cyan' | 'amber' | 'violet'> = {
  STRONGLY_ALIGNED: 'emerald',
  MOSTLY_ALIGNED: 'emerald',
  PARTIALLY_ALIGNED: 'cyan',
  MIXED: 'amber',
  MOSTLY_DIVERGENT: 'violet',
  STRONGLY_DIVERGENT: 'violet',
};

export const ThoughtMatchingAnalysisView: React.FC<ThoughtMatchingAnalysisViewProps> = ({
  data,
  onFinishComparison,
  onRestartComparison,
  isLoading = false,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 1: HERO COMPARISON SUMMARY                               */}
      {/* ───────────────────────────────────────────────────────────── */}
      <GlassCard style={{ borderLeft: '4px solid var(--accent-violet)', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant="violet">IDEA COMPARISON</Badge>
            <Badge variant={CATEGORY_BADGE_VARIANT[data.relationshipCategory]}>
              {data.relationshipCategory.replace('_', ' ')}
            </Badge>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Qualitative Idea Alignment Analysis
          </div>
        </div>

        {/* Claims A vs B Side-by-Side Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px', marginBottom: '16px' }}>
          <div style={{ background: 'var(--bg-tertiary)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>CLAIM A</div>
            <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px' }}>"{data.thoughtA}"</div>
          </div>
          <div style={{ background: 'var(--bg-tertiary)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--accent-violet)', textTransform: 'uppercase' }}>CLAIM B</div>
            <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px' }}>"{data.thoughtB}"</div>
          </div>
        </div>

        {/* Core Synthesis: Similarity vs Difference Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '4px' }}>
              PRIMARY SIMILARITY
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
              {data.strongestSimilarity}
            </p>
          </div>

          <div style={{ background: 'rgba(168, 85, 247, 0.05)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(168, 85, 247, 0.2)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-violet)', textTransform: 'uppercase', marginBottom: '4px' }}>
              PRIMARY DIVERGENCE
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
              {data.strongestDifference}
            </p>
          </div>
        </div>
      </GlassCard>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 2: CONVERGENCE VS DIVERGENCE BALANCE SHEET               */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        <GlassCard style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '12px' }}>
            <CheckCircle2 size={16} />
            <span>Points of Convergence (Agreement)</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {data.areasOfAgreement.map((item, idx) => (
              <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
                <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>•</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard style={{ borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '12px' }}>
            <XCircle size={16} />
            <span>Points of Divergence (Disagreement)</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {data.areasOfDisagreement.map((item, idx) => (
              <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
                <span style={{ color: 'var(--accent-amber)', fontWeight: 700 }}>•</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 3: PROGRESSIVE DISCLOSURE (Differing Priorities & Resolution) */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {data.differingPriorities && data.differingPriorities.length > 0 && (
          <Accordion
            title="Differing Priorities & Premise Trade-Offs"
            subtitle="Priority friction"
            badge={<Sliders size={16} style={{ color: 'var(--accent-violet)' }} />}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.differingPriorities.map((item, idx) => (
                <div key={idx} style={{ background: 'var(--bg-secondary)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--accent-cyan)' }}>Priority A: {item.priorityA}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--accent-violet)', marginTop: '4px' }}>Priority B: {item.priorityB}</div>
                </div>
              ))}
            </div>
          </Accordion>
        )}

        {(data.convergenceConditions.length > 0 || data.divergenceConditions.length > 0) && (
          <Accordion
            title="Resolution Conditions (What Would Align or Separate These Ideas?)"
            subtitle="Alignment drivers"
            badge={<Layers size={16} style={{ color: 'var(--accent-cyan)' }} />}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.convergenceConditions.map((cond, idx) => (
                <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>Alignment Condition: </span>
                  {cond}
                </div>
              ))}
              {data.divergenceConditions.map((cond, idx) => (
                <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <span style={{ color: 'var(--accent-violet)', fontWeight: 700 }}>Divergence Condition: </span>
                  {cond}
                </div>
              ))}
            </div>
          </Accordion>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 4: DEEP DIVE ACTION BAR                                  */}
      {/* ───────────────────────────────────────────────────────────── */}
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
              <HelpCircle size={15} style={{ color: 'var(--accent-cyan)' }} />
              <span>Reflection Question</span>
            </div>
            {data.reflectionQuestions && data.reflectionQuestions.length > 0 && (
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                • {data.reflectionQuestions[0]}
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {onRestartComparison && (
              <Button variant="secondary" onClick={onRestartComparison} icon={<RotateCcw size={16} />}>
                Compare New Ideas
              </Button>
            )}
            {onFinishComparison && (
              <Button variant="primary" onClick={onFinishComparison}>
                Save Session
              </Button>
            )}
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
