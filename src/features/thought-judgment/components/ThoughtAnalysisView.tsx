import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { ThoughtAnalysisResponse } from '../types';
import { ShieldCheck, CheckCircle2, XCircle, AlertCircle, ShieldAlert, Sparkles, Scale, RefreshCw, HelpCircle } from 'lucide-react';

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 1. Submitted Claim & Context */}
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <Badge variant="cyan">EVALUATED CLAIM</Badge>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ShieldAlert size={12} style={{ color: 'var(--accent-amber)' }} />
            <span>Qualitative reasoning evaluation — judging argument, not person</span>
          </div>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
          "{data.thought}"
        </h3>

        {data.context && (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            Context: {data.context}
          </p>
        )}
      </GlassCard>

      {/* 2. Qualitative Indicators Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '12px',
        }}
      >
        <div style={{ background: 'var(--bg-tertiary)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>ARGUMENT CLARITY</div>
          <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--accent-cyan)', marginTop: '4px' }}>
            {data.clarityRating}
          </div>
        </div>

        <div style={{ background: 'var(--bg-tertiary)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>EVIDENCE BASIS</div>
          <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--accent-violet)', marginTop: '4px' }}>
            {data.evidenceRating}
          </div>
        </div>

        <div style={{ background: 'var(--bg-tertiary)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>LOGICAL COHERENCE</div>
          <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--accent-emerald)', marginTop: '4px' }}>
            {data.reasoningRating}
          </div>
        </div>

        <div style={{ background: 'var(--bg-tertiary)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>CONCLUSION SUPPORT</div>
          <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--accent-amber)', marginTop: '4px' }}>
            {data.conclusionRating}
          </div>
        </div>
      </div>

      {/* 3. Neutral Interpretation */}
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
          <Scale size={16} style={{ color: 'var(--accent-cyan)' }} />
          <span>Neutral Interpretation (What I Understand)</span>
        </div>
        <p style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>
          {data.interpretation}
        </p>
      </GlassCard>

      {/* 4. Strengths vs Weaknesses (2-column grid) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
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

      {/* 5. Underlying Assumptions */}
      <GlassCard>
        <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
          Underlying Premises & Assumptions
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {data.assumptions.map((asm, idx) => (
            <div
              key={idx}
              style={{
                padding: '10px 14px',
                background: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span style={{ fontWeight: 600, color: 'var(--accent-violet)', marginRight: '8px' }}>Assumption {idx + 1}:</span>
              {asm}
            </div>
          ))}
        </div>
      </GlassCard>

      {/* 6. Steelman Counterargument */}
      <GlassCard style={{ background: 'rgba(56, 189, 248, 0.05)', borderColor: 'var(--border-accent)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '8px' }}>
          <ShieldCheck size={16} />
          <span>Steelman Counterargument (Strongest Objection)</span>
        </div>
        <p style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', lineHeight: 1.6, fontStyle: 'italic', marginBottom: '14px' }}>
          "{data.strongestCounterargument}"
        </p>
        <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          Alternative Framing: {data.alternativePerspective}
        </div>
      </GlassCard>

      {/* 7. What Would Change The Conclusion? */}
      <GlassCard>
        <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
          What Information Would Change This Conclusion?
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {data.whatWouldChangeTheConclusion.map((item, idx) => (
            <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
              <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>→</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* 8. Reflection Questions & Stress Test Action */}
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
          <HelpCircle size={16} style={{ color: 'var(--accent-cyan)' }} />
          <span>Questions to Deepen Your Reasoning</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
          {data.suggestedQuestions.map((q, idx) => (
            <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              • {q}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
          {onStressTest && (
            <Button
              variant="secondary"
              onClick={onStressTest}
              disabled={isLoading}
              icon={<Sparkles size={16} />}
            >
              <span>STRESS TEST MY THOUGHT (DEEP DIVE)</span>
            </Button>
          )}
        </div>
      </GlassCard>
    </div>
  );
};
