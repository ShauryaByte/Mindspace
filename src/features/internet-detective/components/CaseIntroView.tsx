import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { InvestigationCase } from '../types';
import { FileText, HelpCircle, CheckCircle2, AlertTriangle, ArrowRight, RotateCcw } from 'lucide-react';

export interface CaseIntroViewProps {
  investigationCase: InvestigationCase;
  onBeginInvestigation: () => void;
  onBackToCases: () => void;
}

export const CaseIntroView: React.FC<CaseIntroViewProps> = ({
  investigationCase,
  onBeginInvestigation,
  onBackToCases,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant="cyan">CASE FILE #{investigationCase.id.toUpperCase()}</Badge>
            <Badge variant="emerald">{investigationCase.difficulty}</Badge>
          </div>

          <Button variant="secondary" size="sm" onClick={onBackToCases} icon={<RotateCcw size={14} />}>
            Back to Case Files
          </Button>
        </div>

        <h2 style={{ fontSize: '1.625rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
          {investigationCase.title}
        </h2>

        <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '16px' }}>
          {investigationCase.premise}
        </p>

        {/* Primary Investigation Question */}
        <div
          style={{
            background: 'rgba(56, 189, 248, 0.08)',
            border: '1px solid var(--border-accent)',
            borderRadius: 'var(--radius-md)',
            padding: '16px',
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '6px' }}>
            <HelpCircle size={16} />
            <span>PRIMARY INVESTIGATION QUESTION</span>
          </div>
          <p style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.5 }}>
            "{investigationCase.investigationQuestion}"
          </p>
        </div>

        {/* Knowns vs Unknowns Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-emerald)', textTransform: 'uppercase', marginBottom: '8px' }}>
              VERIFIED KNOWN INFORMATION
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {investigationCase.knownInformation.map((info, idx) => (
                <div key={idx} style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', display: 'flex', gap: '6px' }}>
                  <span style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>✓</span>
                  <span>{info}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '8px' }}>
              UNRESOLVED UNKNOWNS
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {investigationCase.unknownInformation.map((info, idx) => (
                <div key={idx} style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', display: 'flex', gap: '6px' }}>
                  <span style={{ color: 'var(--accent-amber)', fontWeight: 700 }}>?</span>
                  <span>{info}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button variant="primary" size="lg" onClick={onBeginInvestigation} icon={<ArrowRight size={18} />}>
            OPEN CASE EVIDENCE WORKSPACE
          </Button>
        </div>
      </GlassCard>
    </div>
  );
};
