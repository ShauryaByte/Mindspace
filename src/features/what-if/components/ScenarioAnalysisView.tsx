import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Accordion } from '@/components/shared/Accordion';
import { ScenarioAnalysisResponse, UncertaintyLevel } from '../types';
import { ConsequenceMapView } from './ConsequenceMapView';
import { Sparkles, RotateCcw, CheckCircle2, ShieldAlert, GitCommit, Scale } from 'lucide-react';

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 1: HERO SIMULATION INSIGHT                               */}
      {/* ───────────────────────────────────────────────────────────── */}
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant="cyan">{data.category} HYPOTHETICAL</Badge>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ShieldAlert size={13} style={{ color: 'var(--accent-amber)' }} />
            <span>Qualitative Scenario Exploration</span>
          </div>
        </div>

        <h2 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
          "{data.scenario}"
        </h2>

        {data.context && (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: '16px' }}>
            Starting Conditions: {data.context}
          </p>
        )}

        {/* Core Takeaway Banner */}
        <div style={{ background: 'rgba(56, 189, 248, 0.05)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-accent)', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '6px' }}>
            <Sparkles size={15} />
            <span>Core Simulation Insight</span>
          </div>
          <p style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.5 }}>
            "{data.keyTakeaway}"
          </p>
        </div>

        {/* First-Order Immediate Consequences Summary */}
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
          Immediate First-Order Impacts
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
          {data.immediateEffects.slice(0, 2).map((item) => (
            <div key={item.id} style={{ background: 'var(--bg-tertiary)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.title}</span>
                <Badge variant={UNCERTAINTY_BADGE_VARIANT[item.uncertainty]}>{item.uncertainty.replace('_', ' ')}</Badge>
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{item.explanation}</p>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 2: VISUAL CONSEQUENCE MAP CANVAS                         */}
      {/* ───────────────────────────────────────────────────────────── */}
      <ConsequenceMapView
        scenarioTitle={data.scenario}
        immediateEffects={data.immediateEffects}
        secondOrderEffects={data.secondOrderEffects}
        alternativeBranches={data.alternativeBranches}
        onSelectBranch={onExploreBranch}
        selectedNodeId={selectedNodeId}
        onSelectNode={(id) => setSelectedNodeId(id)}
      />

      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 3: PROGRESSIVE DISCLOSURE (Ripple Effects & Trade-offs)  */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {data.secondOrderEffects && data.secondOrderEffects.length > 0 && (
          <Accordion
            title="Second-Order Downstream Ripple Effects"
            subtitle={`${data.secondOrderEffects.length} second-order consequences`}
            badge={<GitCommit size={16} style={{ color: 'var(--accent-violet)' }} />}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.secondOrderEffects.map((item) => (
                <div key={item.id} style={{ background: 'var(--bg-secondary)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.title}</span>
                    <Badge variant={UNCERTAINTY_BADGE_VARIANT[item.uncertainty]}>{item.uncertainty.replace('_', ' ')}</Badge>
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{item.explanation}</p>
                </div>
              ))}
            </div>
          </Accordion>
        )}

        {(data.tradeoffs.length > 0 || data.uncertainties.length > 0) && (
          <Accordion
            title="Systemic Trade-Offs & Key Uncertainties"
            subtitle="Friction & variables"
            badge={<Scale size={16} style={{ color: 'var(--accent-amber)' }} />}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '6px' }}>SYSTEMIC TRADE-OFFS</div>
                {data.tradeoffs.map((item, idx) => (
                  <div key={idx} style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>• {item}</div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-amber)', marginBottom: '6px' }}>KEY UNCERTAINTIES</div>
                {data.uncertainties.map((item, idx) => (
                  <div key={idx} style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>? {item}</div>
                ))}
              </div>
            </div>
          </Accordion>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 4: ACTION BAR                                            */}
      {/* ───────────────────────────────────────────────────────────── */}
      <GlassCard style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          {data.followUpQuestions && data.followUpQuestions.length > 0 && (
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>Follow-Up Simulation Question: </span>
              {data.followUpQuestions[0]}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <Button variant="secondary" onClick={onRestartScenario} icon={<RotateCcw size={16} />}>
            New Scenario
          </Button>
          <Button variant="primary" onClick={onFinishScenario} icon={<CheckCircle2 size={16} />}>
            Save Session
          </Button>
        </div>
      </GlassCard>
    </div>
  );
};
