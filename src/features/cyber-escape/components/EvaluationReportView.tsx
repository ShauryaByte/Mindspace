import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { FinalEvaluationResponse, QualitativeRating } from '../types';
import { CheckCircle2, AlertCircle, Award, RotateCcw, ShieldCheck } from 'lucide-react';

export interface EvaluationReportViewProps {
  evaluation: FinalEvaluationResponse;
  scenarioTitle: string;
  onFinishScenario: () => void;
  onRestartScenario: () => void;
}

const RATING_BADGE_VARIANT: Record<QualitativeRating, 'emerald' | 'cyan' | 'amber'> = {
  STRONG: 'emerald',
  MIXED: 'cyan',
  NEEDS_WORK: 'amber',
};

const VERDICT_BADGE: Record<string, { label: string; variant: 'emerald' | 'cyan' | 'amber' }> = {
  INVESTIGATION_SOUND: { label: 'INVESTIGATION SOUND', variant: 'emerald' },
  INVESTIGATION_PARTIALLY_SOUND: { label: 'INVESTIGATION PARTIALLY SOUND', variant: 'cyan' },
  INVESTIGATION_NEEDS_REVIEW: { label: 'INVESTIGATION NEEDS REVIEW', variant: 'amber' },
};

export const EvaluationReportView: React.FC<EvaluationReportViewProps> = ({
  evaluation,
  scenarioTitle,
  onFinishScenario,
  onRestartScenario,
}) => {
  const verdictInfo = VERDICT_BADGE[evaluation.overallVerdict] || VERDICT_BADGE.INVESTIGATION_PARTIALLY_SOUND;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <GlassCard style={{ borderLeft: '4px solid var(--accent-emerald)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
          <Badge variant={verdictInfo.variant}>{verdictInfo.label}</Badge>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Scenario: {scenarioTitle}</span>
        </div>

        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
          SOC Senior Lead Evaluation Report
        </h2>

        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
          Analyst Reasoning: "{evaluation.analystNotes}"
        </p>
      </GlassCard>

      {/* 5 Qualitative Indicators */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
        <GlassCard>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>TRIAGE</span>
          <div style={{ marginTop: '6px' }}>
            <Badge variant={RATING_BADGE_VARIANT[evaluation.qualitativeAssessment.triage]}>
              {evaluation.qualitativeAssessment.triage}
            </Badge>
          </div>
        </GlassCard>

        <GlassCard>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>EVIDENCE SELECTION</span>
          <div style={{ marginTop: '6px' }}>
            <Badge variant={RATING_BADGE_VARIANT[evaluation.qualitativeAssessment.evidenceSelection]}>
              {evaluation.qualitativeAssessment.evidenceSelection}
            </Badge>
          </div>
        </GlassCard>

        <GlassCard>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>CORRELATION</span>
          <div style={{ marginTop: '6px' }}>
            <Badge variant={RATING_BADGE_VARIANT[evaluation.qualitativeAssessment.correlation]}>
              {evaluation.qualitativeAssessment.correlation}
            </Badge>
          </div>
        </GlassCard>

        <GlassCard>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>RESPONSE DECISION</span>
          <div style={{ marginTop: '6px' }}>
            <Badge variant={RATING_BADGE_VARIANT[evaluation.qualitativeAssessment.responseDecision]}>
              {evaluation.qualitativeAssessment.responseDecision}
            </Badge>
          </div>
        </GlassCard>

        <GlassCard>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>UNCERTAINTY</span>
          <div style={{ marginTop: '6px' }}>
            <Badge variant={RATING_BADGE_VARIANT[evaluation.qualitativeAssessment.uncertainty]}>
              {evaluation.qualitativeAssessment.uncertainty}
            </Badge>
          </div>
        </GlassCard>
      </div>

      {/* What You Got Right vs What You Missed */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <GlassCard style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '8px' }}>
            <CheckCircle2 size={16} />
            <span>What You Got Right</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {evaluation.whatYouGotRight.map((item, idx) => (
              <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                • {item}
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard style={{ borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '8px' }}>
            <AlertCircle size={16} />
            <span>What You Missed / Could Improve</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {evaluation.whatYouMissed.map((item, idx) => (
              <div key={idx} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                • {item}
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Key Takeaway */}
      <GlassCard>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '6px' }}>
          Key SOC Investigation Takeaway
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          {evaluation.keyInvestigationTakeaway}
        </p>
      </GlassCard>

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '8px' }}>
        <Button variant="secondary" onClick={onRestartScenario} icon={<RotateCcw size={16} />}>
          Investigate Another Scenario
        </Button>
        <Button variant="primary" onClick={onFinishScenario} icon={<Award size={16} />}>
          Finish & Save SOC Record
        </Button>
      </div>
    </div>
  );
};
