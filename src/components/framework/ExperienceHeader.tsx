import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, BarChart2 } from 'lucide-react';
import { ExperienceContract } from '@/types/framework';
import { DomainBadge, StatusBadge } from './Badges';
import { Button } from '@/components/shared/Button';

export interface ExperienceHeaderProps {
  experience: ExperienceContract;
  onExit?: () => void;
}

export const ExperienceHeader: React.FC<ExperienceHeaderProps> = ({
  experience,
  onExit,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        paddingBottom: '20px',
        borderBottom: '1px solid var(--border-subtle)',
        marginBottom: '24px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {onExit ? (
            <Button variant="ghost" size="sm" onClick={onExit}>
              <ArrowLeft size={16} />
              <span>Back</span>
            </Button>
          ) : (
            <Link href={`/${experience.domain.toLowerCase()}`} style={{ textDecoration: 'none' }}>
              <Button variant="ghost" size="sm">
                <ArrowLeft size={16} />
                <span>{experience.domain} Domain</span>
              </Button>
            </Link>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <DomainBadge domain={experience.domain} />
          <StatusBadge status={experience.status} />
        </div>
      </div>

      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
          {experience.title}
        </h1>
        <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
          {experience.shortDescription}
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Clock size={14} />
          <span>{experience.estimatedDuration}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <BarChart2 size={14} />
          <span style={{ textTransform: 'capitalize' }}>{experience.difficulty}</span>
        </div>
      </div>
    </div>
  );
};
