import React from 'react';
import { Badge } from '@/components/shared/Badge';
import { ExperienceDomain, ExperienceStatus } from '@/types/framework';

export interface StatusBadgeProps {
  status: ExperienceStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  switch (status) {
    case 'planned':
      return <Badge variant="amber" className={className}>Planned (Unbuilt)</Badge>;
    case 'available':
      return <Badge variant="emerald" className={className}>Available</Badge>;
    case 'beta':
      return <Badge variant="cyan" className={className}>Beta</Badge>;
    case 'disabled':
      return <Badge variant="muted" className={className}>Disabled</Badge>;
    default:
      return <Badge variant="muted" className={className}>{status}</Badge>;
  }
};

export interface DomainBadgeProps {
  domain: ExperienceDomain;
  className?: string;
}

export const DomainBadge: React.FC<DomainBadgeProps> = ({ domain, className }) => {
  switch (domain) {
    case 'INVESTIGATE':
      return <Badge variant="cyan" className={className}>INVESTIGATE</Badge>;
    case 'EXPLORE':
      return <Badge variant="cyan" className={className}>EXPLORE</Badge>;
    case 'THINK':
      return <Badge variant="violet" className={className}>THINK</Badge>;
    case 'TEST':
      return <Badge variant="amber" className={className}>TEST</Badge>;
    case 'BUILD':
      return <Badge variant="emerald" className={className}>BUILD</Badge>;
    case 'LEARN':
      return <Badge variant="violet" className={className}>LEARN</Badge>;
    default:
      return <Badge variant="muted" className={className}>{domain}</Badge>;
  }
};
