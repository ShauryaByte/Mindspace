import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { InvestigationCase } from '../types';
import { Search, ShieldAlert, BookOpen, Clock, ArrowRight } from 'lucide-react';

export interface CaseSelectorProps {
  cases: InvestigationCase[];
  onSelectCase: (caseId: string) => void;
}

const DIFFICULTY_BADGE_VARIANT: Record<string, 'cyan' | 'emerald' | 'amber' | 'violet'> = {
  EASY: 'emerald',
  MEDIUM: 'cyan',
  HARD: 'amber',
};

export const CaseSelector: React.FC<CaseSelectorProps> = ({ cases, onSelectCase }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <Search size={20} style={{ color: 'var(--accent-cyan)' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Investigation Case Files
          </h2>
        </div>
        <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          Select an authentic open-source investigation case. Examine source reliability, extract evidence, detect contradictions, and submit your final conclusion.
        </p>
      </GlassCard>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {cases.map((item) => (
          <GlassCard key={item.id} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Badge variant={DIFFICULTY_BADGE_VARIANT[item.difficulty]}>{item.difficulty} CASE</Badge>
                <Badge variant="cyan">{item.category}</Badge>
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
                {item.title}
              </h3>

              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '12px' }}>
                {item.premise}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {item.evidenceList.length} Evidence Items • {item.sources.length} Sources
              </span>

              <Button
                variant="primary"
                size="sm"
                onClick={() => onSelectCase(item.id)}
                icon={<ArrowRight size={14} />}
              >
                Inspect Case
              </Button>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};
