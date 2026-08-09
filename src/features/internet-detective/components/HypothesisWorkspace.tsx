import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { InvestigationCase, HypothesisOption } from '../types';
import { Award, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

export interface HypothesisWorkspaceProps {
  investigationCase: InvestigationCase;
  onSubmitConclusion: (selectedHypothesisId: string, reasoning: string) => void;
  onBackToBoard: () => void;
  isLoading: boolean;
}

export const HypothesisWorkspace: React.FC<HypothesisWorkspaceProps> = ({
  investigationCase,
  onSubmitConclusion,
  onBackToBoard,
  isLoading,
}) => {
  const [selectedHypothesisId, setSelectedHypothesisId] = useState<string>(
    investigationCase.hypotheses[0]?.id || ''
  );
  const [reasoningText, setReasoningText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = reasoningText.trim();
    if (!clean) {
      setError('Please provide your reasoning and evidence summary before submitting your conclusion.');
      return;
    }
    setError(null);
    onSubmitConclusion(selectedHypothesisId, clean);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <Badge variant="cyan">HYPOTHESIS & CONCLUSION FORMULATION</Badge>
          <Button variant="secondary" size="sm" onClick={onBackToBoard} icon={<ArrowLeft size={14} />}>
            Back to Evidence Workspace
          </Button>
        </div>

        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
          Final Case Deduction: {investigationCase.title}
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Review the candidate hypotheses, select the conclusion best supported by evidence, and state your reasoning.
        </p>
      </GlassCard>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Candidate Hypotheses Selection List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              SELECT CANDIDATE HYPOTHESIS
            </span>

            {investigationCase.hypotheses.map((hyp) => {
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

          {/* Reasoning & Evidence Explanation Textarea */}
          <GlassCard>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
              YOUR REASONING & EVIDENCE SUMMARY (REQUIRED)
            </span>
            <textarea
              rows={6}
              placeholder="Explain why your selected hypothesis is best supported by the evidence. Reference specific sources, timeline events, or contradictions..."
              value={reasoningText}
              onChange={(e) => {
                setReasoningText(e.target.value);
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

          {/* Submit Button */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading || !reasoningText.trim()}
              icon={<Award size={18} />}
            >
              {isLoading ? 'Evaluating Conclusion...' : 'SUBMIT FINAL CONCLUSION FOR EVALUATION'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
