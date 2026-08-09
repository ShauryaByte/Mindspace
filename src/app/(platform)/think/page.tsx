'use client';

import React from 'react';
import { Container, PageHeader } from '@/components/shared/Container';
import { Badge } from '@/components/shared/Badge';
import { getExperiencesByDomain } from '@/services/experiences/registry';
import { ExperienceGrid } from '@/components/framework/ExperienceGrid';

export default function ThinkDomainPage() {
  const experiences = getExperiencesByDomain('THINK');

  return (
    <Container>
      <PageHeader
        title="Think Domain"
        subtitle="Cognitive models, judgment analysis, pattern matching, and scenario simulation."
        badge={<Badge variant="cyan">{experiences.length} Registered Contracts</Badge>}
      />

      <ExperienceGrid experiences={experiences} />
    </Container>
  );
}
