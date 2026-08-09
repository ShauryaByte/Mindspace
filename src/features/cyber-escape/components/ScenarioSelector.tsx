import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { CyberScenario } from '../types';
import { ShieldAlert, Terminal, ArrowRight } from 'lucide-react';

export interface ScenarioSelectorProps {
  scenarios: CyberScenario[];
  onSelectScenario: (scenarioId: string) => void;
}

const DIFFICULTY_BADGE_VARIANT: Record<string, 'emerald' | 'cyan' | 'amber'> = {
  BEGINNER: 'emerald',
  INTERMEDIATE: 'cyan',
  ADVANCED: 'amber',
};

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({ scenarios, onSelectScenario }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <ShieldAlert size={20} style={{ color: 'var(--accent-cyan)' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            SOC Incident Investigation Simulator
          </h2>
        </div>
        <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          Step into the role of an L1 Security Operations Center analyst. Receive security alerts, analyze synthetic telemetry logs, correlate attack timelines, and execute defensive containment verdicts.
        </p>
      </GlassCard>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {scenarios.map((item) => (
          <GlassCard key={item.id} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Badge variant={DIFFICULTY_BADGE_VARIANT[item.difficulty]}>{item.difficulty}</Badge>
                <Badge variant={item.alert.severity === 'CRITICAL' ? 'amber' : 'cyan'}>
                  {item.alert.severity} SEVERITY
                </Badge>
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
                {item.title}
              </h3>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '12px' }}>
                {item.alert.summary}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Target: {item.alert.affectedAsset}
              </span>

              <Button
                variant="primary"
                size="sm"
                onClick={() => onSelectScenario(item.id)}
                icon={<ArrowRight size={14} />}
              >
                RECEIVE ALERT
              </Button>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};
