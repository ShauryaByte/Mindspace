import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { ThoughtComparisonResponse, RelationshipCategory } from '../types';
import { ComparisonMapView } from './ComparisonMapView';
import { GitCompare, ShieldAlert, Sparkles, CheckCircle2, AlertCircle, ArrowRight, RotateCcw, HelpCircle, Layers } from 'lucide-react';
import Link from 'next/link';

export interface ThoughtMatchingAnalysisViewProps {
  data: ThoughtComparisonResponse;
  onFinishComparison: () => void;
  onRestartComparison: () => void;
  isLoading?: boolean;
}

const CATEGORY_BADGE_VARIANT: Record<RelationshipCategory, 'cyan' | 'emerald' | 'amber' | 'violet'> = {
  STRONGLY_ALIGNED: 'emerald',
  MOSTLY_ALIGNED: 'cyan',
  PARTIALLY_ALIGNED: 'cyan',
  MIXED: 'amber',
  MOSTLY_DIVERGENT: 'amber',
  STRONGLY_DIVERGENT: 'violet',
};

export const ThoughtMatchingAnalysisView: React.FC<ThoughtMatchingAnalysisViewProps> = ({
  data,
  onFinishComparison,
  onRestartComparison,
  isLoading = false,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 1. Relationship Header & Disclaimer */}
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant={CATEGORY_BADGE_VARIANT[data.relationshipCategory]}>
              {data.relationshipCategory.replace('_', ' ')}
            </Badge>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              IDEA RELATIONSHIP MODEL
            </span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ShieldAlert size={12} style={{ color: 'var(--accent-amber)' }} />
            <span>Comparing ideas only — not personal compatibility</span>
          </div>
        </div>

        <h2 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
          Structural Comparison: Thought A ↔ Thought B
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          <div style={{ background: 'var(--bg-tertiary)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--accent-cyan)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>THOUGHT A</div>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>"{data.thoughtA}"</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{data.neutralInterpretationA}</div>
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--accent-violet)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>THOUGHT B</div>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>"{data.thoughtB}"</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{data.neutralInterpretationB}</div>
          </div>
        </div>
      </GlassCard>

      {/* 2. Visual Comparison Map Canvas */}
      <ComparisonMapView
        thoughtA={data.thoughtA}
        thoughtB={data.thoughtB}
        relationshipCategory={data.relationshipCategory}
        sharedAssumptions={data.sharedAssumptions}
        differingAssumptions={data.differingAssumptions}
        differingPriorities={data.differingPriorities}
      />

      {/* 3. Strongest Similarity vs Strongest Difference (2-column layout) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <GlassCard style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '8px' }}>
            <CheckCircle2 size={16} />
            <span>Strongest Point of Similarity</span>
          </div>
          <p style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
            "{data.strongestSimilarity}"
          </p>
        </GlassCard>

        <GlassCard style={{ borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '8px' }}>
            <AlertCircle size={16} />
            <span>Strongest Point of Difference</span>
          </div>
          <p style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
            "{data.strongestDifference}"
          </p>
        </GlassCard>
      </div>

      {/* 4. Shared vs Differing Assumptions */}
      <GlassCard>
        <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
          Assumption Breakdown (What Must Be True)
        </h4>

        {data.sharedAssumptions.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '6px' }}>
              Shared Baseline Assumptions
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {data.sharedAssumptions.map((asm, idx) => (
                <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  • {asm}
                </div>
              ))}
            </div>
          </div>
        )}

        {data.differingAssumptions.length > 0 && (
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '8px' }}>
              Divergent Underlying Assumptions
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.differingAssumptions.map((item, idx) => (
                <div key={idx} style={{ background: 'var(--bg-tertiary)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', fontSize: '0.8125rem' }}>
                  <div style={{ color: 'var(--accent-cyan)', marginBottom: '4px' }}>Premise A: {item.premiseA}</div>
                  <div style={{ color: 'var(--accent-violet)' }}>Premise B: {item.premiseB}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </GlassCard>

      {/* 5. Convergence vs Divergence Conditions (Where positions meet or stay apart) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <GlassCard>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '12px' }}>
            Convergence Conditions (Where Positions Meet)
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {data.convergenceConditions.map((item, idx) => (
              <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
                <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>→</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '12px' }}>
            Divergence Conditions (What Keeps Them Apart)
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {data.divergenceConditions.map((item, idx) => (
              <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
                <span style={{ color: 'var(--accent-amber)', fontWeight: 700 }}>⇥</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* 6. Reflection Questions */}
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
          <HelpCircle size={16} style={{ color: 'var(--accent-cyan)' }} />
          <span>Questions to Refine Idea Comparison</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {data.reflectionQuestions.map((q, idx) => (
            <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              • {q}
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '8px' }}>
        <Button variant="secondary" onClick={onRestartComparison} icon={<RotateCcw size={16} />}>
          Compare New Ideas
        </Button>
        <Button variant="primary" onClick={onFinishComparison} icon={<CheckCircle2 size={16} />}>
          Finish & Save Session
        </Button>
      </div>
    </div>
  );
};
