import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { ExperienceContract } from '@/types/framework';
import { Lock, Cpu, Play } from 'lucide-react';
import { ExperienceHeader } from './ExperienceHeader';

export interface ExperienceIntroProps {
  experience: ExperienceContract;
  onStart?: () => void;
}

export const ExperienceIntro: React.FC<ExperienceIntroProps> = ({
  experience,
  onStart,
}) => {
  const isUnbuilt = experience.status === 'planned';

  return (
    <div>
      <ExperienceHeader experience={experience} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <GlassCard title="Overview & Objective">
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '16px' }}>
            {experience.description}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {experience.tags.map((tag, idx) => (
              <Badge key={idx} variant="muted">
                {tag}
              </Badge>
            ))}
          </div>
        </GlassCard>

        <GlassCard title="Module Infrastructure Specs">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.875rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>AI Integration</span>
              <span style={{ color: experience.requiresAi ? 'var(--accent-violet)' : 'var(--text-secondary)' }}>
                {experience.requiresAi ? 'AI Powered' : 'Deterministic'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Scoring System</span>
              <span style={{ color: 'var(--text-secondary)' }}>
                {experience.supportsScoring ? 'XP & Numerical Benchmark' : 'Qualitative / Discovery'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Module Status</span>
              <span style={{ color: isUnbuilt ? 'var(--accent-amber)' : 'var(--accent-emerald)', fontWeight: 600 }}>
                {isUnbuilt ? 'Planned Framework Contract' : experience.status.toUpperCase()}
              </span>
            </div>
          </div>
        </GlassCard>
      </div>

      {isUnbuilt ? (
        <GlassCard style={{ textAlign: 'center', padding: '36px 20px', borderColor: 'var(--border-strong)' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: 'rgba(245, 158, 11, 0.12)',
              color: 'var(--accent-amber)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
            }}
          >
            <Lock size={24} />
          </div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
            Module Reserved — Phase 1 Framework Active
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', maxWidth: '520px', margin: '0 auto 20px auto' }}>
            This experience contract is registered in the Central Experience Registry. The interactive gameplay, scenario state machine, and UI module will be implemented in a future dedicated phase.
          </p>
          <Button variant="secondary" disabled icon={<Lock size={16} />}>
            Interactive Experience Locked
          </Button>
        </GlassCard>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="primary" size="lg" onClick={onStart} icon={<Play size={18} />}>
            Begin Experience
          </Button>
        </div>
      )}
    </div>
  );
};
