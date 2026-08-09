'use client';

import React from 'react';
import { Container, PageHeader } from '@/components/shared/Container';
import { Badge } from '@/components/shared/Badge';
import { getExperiencesByDomain } from '@/services/experiences/registry';
import { ExperienceGrid } from '@/components/framework/ExperienceGrid';

export default function InvestigateDomainPage() {
  const experiences = getExperiencesByDomain('INVESTIGATE');

  return (
    <Container>
      <PageHeader
        title="Investigate Domain"
        subtitle="Deductive reasoning, web forensics, and digital OSINT challenges."
        badge={<Badge variant="cyan">{experiences.length} Registered Contracts</Badge>}
      />

      <ExperienceGrid experiences={experiences} />
    </Container>
  );
}
