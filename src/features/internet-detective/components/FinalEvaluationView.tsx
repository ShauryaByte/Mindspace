import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { FinalEvaluationResponse, QualitativeRating } from '../types';
import { CheckCircle2, AlertCircle, Award, RotateCcw, ShieldCheck, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export interface FinalEvaluationViewProps {
  evaluation: FinalEvaluationResponse;
  caseTitle: string;
  selectedHypothesisTitle: string;
  onFinishCase: () => void;
  onRestartCase: () => void;
}

const RATING_BADGE_VARIANT: Record<QualitativeRating, 'emerald' | 'cyan' | 'amber'> = {
  STRONG: 'emerald',
  MIXED: 'cyan',
  NEEDS_WORK: 'amber',
};

export const FinalEvaluationView: React.FC<FinalEvaluationViewProps> = ({
  evaluation,
  caseTitle,
  selectedHypothesisTitle,
  onFinishCase,
  onRestartCase,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Qualitative Assessment Header */}
      <GlassCard style={{ borderLeft: '4px solid var(--accent-emerald)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
          <Badge variant="emerald">INVESTIGATION EVALUATION REPORT</Badge>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Case File: {caseTitle}</span>
        </div>

        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
          Conclusion Evaluation: {selectedHypothesisTitle}
        </h2>

        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
          Your Reasoning: "{evaluation.userReasoning}"
        </p>
      </GlassCard>

      {/* 4 Qualitative Assessment Indicators */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <GlassCard>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>SOURCE AWARENESS</span>
          <div style={{ marginTop: '6px' }}>
            <Badge variant={RATING_BADGE_VARIANT[evaluation.qualitativeAssessment.sourceAwareness]}>
              {evaluation.qualitativeAssessment.sourceAwareness}
            </Badge>
          </div>
        </GlassCard>

        <GlassCard>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>EVIDENCE USE</span>
          <div style={{ marginTop: '6px' }}>
            <Badge variant={RATING_BADGE_VARIANT[evaluation.qualitativeAssessment.evidenceUse]}>
              {evaluation.qualitativeAssessment.evidenceUse}
            </Badge>
          </div>
        </GlassCard>

        <GlassCard>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>REASONING QUALITY</span>
          <div style={{ marginTop: '6px' }}>
            <Badge variant={RATING_BADGE_VARIANT[evaluation.qualitativeAssessment.reasoningQuality]}>
              {evaluation.qualitativeAssessment.reasoningQuality}
            </Badge>
          </div>
        </GlassCard>

        <GlassCard>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>UNCERTAINTY AWARENESS</span>
          <div style={{ marginTop: '6px' }}>
            <Badge variant={RATING_BADGE_VARIANT[evaluation.qualitativeAssessment.uncertaintyAwareness]}>
              {evaluation.qualitativeAssessment.uncertaintyAwareness}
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

      {/* Remaining Uncertainty Note */}
      <GlassCard>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '6px' }}>
          Remaining Case Uncertainty
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          {evaluation.remainingUncertainty}
        </p>
      </GlassCard>

      {/* Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '8px' }}>
        <Button variant="secondary" onClick={onRestartCase} icon={<RotateCcw size={16} />}>
          Investigate Another Case
        </Button>
        <Button variant="primary" onClick={onFinishCase} icon={<Award size={16} />}>
          Finish & Save Case Record
        </Button>
      </div>
    </div>
  );
};
