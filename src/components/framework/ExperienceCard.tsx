import React from 'react';
import Link from 'next/link';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { ExperienceContract } from '@/types/framework';
import { DomainBadge, StatusBadge } from './Badges';
import { Clock, ArrowRight, Lock } from 'lucide-react';

export interface ExperienceCardProps {
  experience: ExperienceContract;
}

export const ExperienceCard: React.FC<ExperienceCardProps> = ({ experience }) => {
  const isUnbuilt = experience.status === 'planned';

  return (
    <GlassCard hoverable style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <DomainBadge domain={experience.domain} />
        <StatusBadge status={experience.status} />
      </div>

      <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
        {experience.title}
      </h3>

      <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px', flex: 1 }}>
        {experience.shortDescription}
      </p>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Clock size={12} />
          <span>{experience.estimatedDuration}</span>
        </div>
        <span style={{ textTransform: 'capitalize' }}>{experience.difficulty}</span>
      </div>

      <Link href={experience.route} style={{ textDecoration: 'none', marginTop: 'auto' }}>
        <Button variant="secondary" size="sm" style={{ width: '100%', justifyContent: 'space-between' }}>
          <span>{isUnbuilt ? 'Inspect Contract' : 'Launch Experience'}</span>
          {isUnbuilt ? <Lock size={12} /> : <ArrowRight size={14} />}
        </Button>
      </Link>
    </GlassCard>
  );
};
