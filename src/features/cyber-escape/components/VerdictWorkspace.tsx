import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { CyberScenario } from '../types';
import { Shield, ArrowLeft, Award, AlertCircle } from 'lucide-react';

export interface VerdictWorkspaceProps {
  scenario: CyberScenario;
  onSubmitVerdict: (selectedHypothesisId: string, selectedResponseActionId: string, analystNotes: string) => void;
  onBackToWorkspace: () => void;
  isLoading: boolean;
}

export const VerdictWorkspace: React.FC<VerdictWorkspaceProps> = ({
  scenario,
  onSubmitVerdict,
  onBackToWorkspace,
  isLoading,
}) => {
  const [selectedHypothesisId, setSelectedHypothesisId] = useState<string>(
    scenario.hypotheses[0]?.id || ''
  );
  const [selectedResponseActionId, setSelectedResponseActionId] = useState<string>(
    scenario.responseActions[0]?.id || ''
  );
  const [analystNotes, setAnalystNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = analystNotes.trim();
    if (!clean) {
      setError('Please provide your investigation summary and reasoning before submitting your verdict.');
      return;
    }
    setError(null);
    onSubmitVerdict(selectedHypothesisId, selectedResponseActionId, clean);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <Badge variant="cyan">INCIDENT VERDICT FORMULATION</Badge>
          <Button variant="secondary" size="sm" onClick={onBackToWorkspace} icon={<ArrowLeft size={14} />}>
            Back to Telemetry Console
          </Button>
        </div>

        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
          Incident Classification: {scenario.title}
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Formulate your final SOC verdict. Select the working hypothesis, choose the containment action, and submit your reasoning.
        </p>
      </GlassCard>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Candidate Hypotheses */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              1. SELECT WORKING HYPOTHESIS
            </span>

            {scenario.hypotheses.map((hyp) => {
              const isSelected = selectedHypothesisId === hyp.id;

              return (
                <div
                  key={hyp.id}
                  onClick={() => setSelectedHypothesisId(hyp.id)}
                  style={{
                    background: isSelected ? 'rgba(56, 189, 248, 0.08)' : 'var(--bg-tertiary)',
                    border: '1px solid',
                    borderColor: isSelected ? 'var(--accent-cyan)' : 'var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {hyp.title}
                    </span>
                    {isSelected && <Badge variant="cyan">SELECTED</Badge>}
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {hyp.premise}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Containment Response Action */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              2. SELECT CONTAINMENT / RESPONSE ACTION
            </span>

            {scenario.responseActions.map((act) => {
              const isSelected = selectedResponseActionId === act.id;

              return (
                <div
                  key={act.id}
                  onClick={() => setSelectedResponseActionId(act.id)}
                  style={{
                    background: isSelected ? 'rgba(16, 185, 129, 0.08)' : 'var(--bg-tertiary)',
                    border: '1px solid',
                    borderColor: isSelected ? 'var(--accent-emerald)' : 'var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {act.title}
                    </span>
                    {isSelected && <Badge variant="emerald">SELECTED ACTION</Badge>}
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {act.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Reasoning & Evidence Summary */}
          <GlassCard>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
              3. ANALYST REASONING & EVIDENCE SUMMARY (REQUIRED)
            </span>
            <textarea
              rows={6}
              placeholder="State your evidence breakdown, host correlation, and why your selected containment action is justified..."
              value={analystNotes}
              onChange={(e) => {
                setAnalystNotes(e.target.value);
                if (error) setError(null);
              }}
              style={{
                width: '100%',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '12px',
                color: 'var(--text-primary)',
                fontSize: '0.875rem',
                fontFamily: 'inherit',
                resize: 'vertical',
                outline: 'none',
              }}
            />
            {error && <div style={{ fontSize: '0.8125rem', color: 'var(--accent-red)', marginTop: '6px' }}>{error}</div>}
          </GlassCard>

          {/* Submit Action */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading || !analystNotes.trim()}
              icon={<Award size={18} />}
            >
              {isLoading ? 'Evaluating Verdict...' : 'SUBMIT FINAL INCIDENT VERDICT'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
