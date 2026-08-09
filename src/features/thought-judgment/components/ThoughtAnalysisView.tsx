import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Accordion } from '@/components/shared/Accordion';
import { ThoughtAnalysisResponse } from '../types';
import { ShieldCheck, CheckCircle2, AlertCircle, Sparkles, HelpCircle, ShieldAlert, FileText, Target } from 'lucide-react';

export interface ThoughtAnalysisViewProps {
  data: ThoughtAnalysisResponse;
  onStressTest?: () => void;
  isLoading?: boolean;
}

export const ThoughtAnalysisView: React.FC<ThoughtAnalysisViewProps> = ({
  data,
  onStressTest,
  isLoading = false,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 1: HERO ANSWER & EXECUTIVE SUMMARY                       */}
      {/* ───────────────────────────────────────────────────────────── */}
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant="cyan">EVALUATED CLAIM</Badge>
            <Badge variant={data.reasoningRating === 'COHERENT' ? 'emerald' : 'amber'}>
              {data.reasoningRating} LOGIC
            </Badge>
            <Badge variant={data.evidenceRating === 'STRONG' ? 'emerald' : 'violet'}>
              {data.evidenceRating} EVIDENCE
            </Badge>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ShieldAlert size={13} style={{ color: 'var(--accent-amber)' }} />
            <span>Qualitative Argument Evaluation</span>
          </div>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px', lineHeight: 1.4 }}>
          "{data.thought}"
        </h3>

        {data.context && (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: '16px' }}>
            Context: {data.context}
          </p>
        )}

        {/* Executive Synthesis Summary */}
        <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', marginBottom: '16px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Target size={14} />
            <span>Executive Verdict</span>
          </div>
          <p style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>
            {data.evidenceAssessment}
          </p>
        </div>

        {/* Steelman Counterargument */}
        <div style={{ background: 'rgba(56, 189, 248, 0.05)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-accent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '6px' }}>
            <ShieldCheck size={15} />
            <span>Steelman Counterargument (Strongest Objection)</span>
          </div>
          <p style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', lineHeight: 1.5, fontStyle: 'italic' }}>
            "{data.strongestCounterargument}"
          </p>
          {data.alternativePerspective && (
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '8px' }}>
              Alternative Framing: {data.alternativePerspective}
            </div>
          )}
        </div>
      </GlassCard>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 2: REASONING BALANCE SHEET (Strengths vs Weaknesses)      */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        <GlassCard style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '12px' }}>
            <CheckCircle2 size={16} />
            <span>Reasoning Strengths</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {data.reasoningStrengths.map((str, idx) => (
              <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
                <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>•</span>
                <span>{str}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard style={{ borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '12px' }}>
            <AlertCircle size={16} />
            <span>Potential Weaknesses & Gaps</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {data.reasoningWeaknesses.map((weak, idx) => (
              <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
                <span style={{ color: 'var(--accent-amber)', fontWeight: 700 }}>•</span>
                <span>{weak}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* LEVEL 3: PROGRESSIVE DISCLOSURE (Assumptions & Verification)   */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {data.assumptions && data.assumptions.length > 0 && (
          <Accordion
            title="Underlying Premises & Assumptions"
            subtitle={`(${data.assumptions.length} premises identified)`}
            badge={<FileText size={16} style={{ color: 'var(--accent-violet)' }} />}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.assumptions.map((asm, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '10px 14px',
                    background: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span style={{ fontWeight: 600, color: 'var(--accent-violet)', marginRight: '8px' }}>
                    Premise {idx + 1}:
                  </span>
                  {asm}
                </div>
              ))}
            </div>
          </Accordion>
        )}

        {data.whatWouldChangeTheConclusion && data.whatWouldChangeTheConclusion.length > 0 && (
          <Accordion
            title="Falsification Criteria (What Would Change This Conclusion?)"
            subtitle="Verification conditions"
            badge={<Target size={16} style={{ color: 'var(--accent-cyan)' }} />}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.whatWouldChangeTheConclusion.map((item, idx) => (
                <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
                  <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>→</span>
                  <span>{item}</span>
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
              <HelpCircle size={15} style={{ color: 'var(--accent-cyan)' }} />
              <span>Questions to Deepen Reasoning</span>
            </div>
            {data.suggestedQuestions && data.suggestedQuestions.length > 0 && (
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                • {data.suggestedQuestions[0]}
              </p>
            )}
          </div>

          {onStressTest && (
            <Button
              variant="secondary"
              onClick={onStressTest}
              disabled={isLoading}
              icon={<Sparkles size={16} />}
            >
              <span>STRESS TEST THOUGHT</span>
            </Button>
          )}
        </div>
      </GlassCard>
    </div>
  );
};
