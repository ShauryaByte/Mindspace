import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { CyberScenario } from '../types';
import { ShieldAlert, AlertCircle, ArrowRight, RotateCcw } from 'lucide-react';

export interface AlertModalViewProps {
  scenario: CyberScenario;
  onBeginInvestigation: () => void;
  onBackToScenarios: () => void;
}

export const AlertModalView: React.FC<AlertModalViewProps> = ({
  scenario,
  onBeginInvestigation,
  onBackToScenarios,
}) => {
  const alert = scenario.alert;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <GlassCard style={{ borderLeft: '4px solid var(--accent-red)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant="amber">SECURITY INCIDENT ALERT #{alert.id.toUpperCase()}</Badge>
            <Badge variant={alert.severity === 'CRITICAL' ? 'amber' : 'cyan'}>{alert.severity} SEVERITY</Badge>
          </div>

          <Button variant="secondary" size="sm" onClick={onBackToScenarios} icon={<RotateCcw size={14} />}>
            Back to Scenarios
          </Button>
        </div>

        <h2 style={{ fontSize: '1.625rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
          {alert.ruleName}
        </h2>

        <p style={{ fontSize: '1rem', color: 'var(--accent-red)', fontWeight: 600, marginBottom: '20px' }}>
          {alert.summary}
        </p>

        {/* Alert Telemetry Data Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>TIMESTAMP</span>
            <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px', fontFamily: 'monospace' }}>
              {alert.timestamp}
            </div>
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>AFFECTED ASSET</span>
            <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--accent-cyan)', marginTop: '4px', fontFamily: 'monospace' }}>
              {alert.affectedAsset}
            </div>
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>TELEMETRY SOURCE</span>
            <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px' }}>
              {alert.source}
            </div>
          </div>
        </div>

        {/* Investigation Objective */}
        <div style={{ background: 'rgba(56, 189, 248, 0.08)', border: '1px solid var(--border-accent)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '24px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '6px' }}>
            ANALYST MISSION OBJECTIVE
          </div>
          <p style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
            {scenario.investigationObjective}
          </p>
        </div>

        {/* Action Button */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button variant="primary" size="lg" onClick={onBeginInvestigation} icon={<ArrowRight size={18} />}>
            OPEN SOC INVESTIGATION WORKSPACE
          </Button>
        </div>
      </GlassCard>
    </div>
  );
};
