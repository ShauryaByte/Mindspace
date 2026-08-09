import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { ScenarioAnalysisResponse, UncertaintyLevel } from '../types';
import { ConsequenceMapView } from './ConsequenceMapView';
import { GitBranch, ShieldAlert, Sparkles, AlertTriangle, ArrowRight, RotateCcw, HelpCircle, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export interface ScenarioAnalysisViewProps {
  data: ScenarioAnalysisResponse;
  onExploreBranch?: (branchId: string) => void;
  onFinishScenario: () => void;
  onRestartScenario: () => void;
  isLoading?: boolean;
}

const UNCERTAINTY_BADGE_VARIANT: Record<UncertaintyLevel, 'cyan' | 'emerald' | 'amber' | 'violet'> = {
  HIGHLY_PLAUSIBLE: 'cyan',
  PLAUSIBLE: 'emerald',
  UNCERTAIN: 'amber',
  HIGHLY_SPECULATIVE: 'violet',
};

export const ScenarioAnalysisView: React.FC<ScenarioAnalysisViewProps> = ({
  data,
  onExploreBranch,
  onFinishScenario,
  onRestartScenario,
  isLoading = false,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | undefined>(undefined);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 1. Submitted Scenario Header */}
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <Badge variant="cyan">{data.category} HYPOTHETICAL</Badge>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ShieldAlert size={12} style={{ color: 'var(--accent-amber)' }} />
            <span>Qualitative scenario exploration — distinguishes possible from probable</span>
          </div>
        </div>

        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
          "{data.scenario}"
        </h2>

        {data.context && (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            Starting Conditions: {data.context}
          </p>
        )}
      </GlassCard>

      {/* 2. Visual Consequence Map Canvas */}
      <ConsequenceMapView
        scenarioTitle={data.scenario}
        immediateEffects={data.immediateEffects}
        secondOrderEffects={data.secondOrderEffects}
        alternativeBranches={data.alternativeBranches}
        onSelectBranch={onExploreBranch}
        selectedNodeId={selectedNodeId}
        onSelectNode={(id) => setSelectedNodeId(id)}
      />

      {/* 3. Neutral Interpretation */}
      <GlassCard>
        <h4 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
          Scenario Interpretation & Scope
        </h4>
        <p style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>
          {data.interpretation}
        </p>
      </GlassCard>

      {/* 4. First-Order Consequences (Immediate Effects) */}
      <GlassCard>
        <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
          Level 1: First-Order Immediate Consequences
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {data.immediateEffects.map((item) => (
            <div
              key={item.id}
              style={{
                background: 'var(--bg-tertiary)',
                padding: '14px 16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {item.title}
                </span>
                <Badge variant={UNCERTAINTY_BADGE_VARIANT[item.uncertainty]}>
                  {item.uncertainty.replace('_', ' ')}
                </Badge>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '8px' }}>
                {item.explanation}
              </p>
              {item.downstreamEffects && item.downstreamEffects.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  {item.downstreamEffects.map((down, idx) => (
                    <span key={idx}>→ Downstream: {down}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </GlassCard>

      {/* 5. Second-Order Consequences (Ripple Effects) */}
      <GlassCard>
        <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
          Level 2: Second-Order Downstream Ripple Effects
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {data.secondOrderEffects.map((item) => (
            <div
              key={item.id}
              style={{
                background: 'var(--bg-tertiary)',
                padding: '14px 16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {item.title}
                </span>
                <Badge variant={UNCERTAINTY_BADGE_VARIANT[item.uncertainty]}>
                  {item.uncertainty.replace('_', ' ')}
                </Badge>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {item.explanation}
              </p>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* 6. Systemic Trade-Offs & Key Uncertainties (2-column layout) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <GlassCard>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '12px' }}>
            Systemic Trade-Offs & Frictions
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {data.tradeoffs.map((item, idx) => (
              <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
                <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>•</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '12px' }}>
            Key Uncertainties & Variables
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {data.uncertainties.map((item, idx) => (
              <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
                <span style={{ color: 'var(--accent-amber)', fontWeight: 700 }}>?</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* 7. Key Takeaway & Reflection */}
      <GlassCard style={{ background: 'rgba(56, 189, 248, 0.05)', borderColor: 'var(--border-accent)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '8px' }}>
          <Sparkles size={16} />
          <span>Core Simulation Insight</span>
        </div>
        <p style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.6, marginBottom: '16px' }}>
          "{data.keyTakeaway}"
        </p>

        {data.followUpQuestions.length > 0 && (
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
              Follow-Up Simulation Questions
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              {data.followUpQuestions.map((q, idx) => (
                <span key={idx}>• {q}</span>
              ))}
            </div>
          </div>
        )}
      </GlassCard>

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '8px' }}>
        <Button variant="secondary" onClick={onRestartScenario} icon={<RotateCcw size={16} />}>
          Explore New Scenario
        </Button>
        <Button variant="primary" onClick={onFinishScenario} icon={<CheckCircle2 size={16} />}>
          Finish & Save Session
        </Button>
      </div>
    </div>
  );
};
