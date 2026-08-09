'use client';

import React from 'react';
import { Container, PageHeader } from '@/components/shared/Container';
import { Badge } from '@/components/shared/Badge';
import { getExperiencesByDomain } from '@/services/experiences/registry';
import { ExperienceGrid } from '@/components/framework/ExperienceGrid';

export default function LearnDomainPage() {
  const experiences = getExperiencesByDomain('LEARN');

  return (
    <Container>
      <PageHeader
        title="Learn Domain"
        subtitle="First-principles conceptual understanding and simplified explanations."
        badge={<Badge variant="cyan">{experiences.length} Registered Contract</Badge>}
      />

      <ExperienceGrid experiences={experiences} />
    </Container>
  );
}
