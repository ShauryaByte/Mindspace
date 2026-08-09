'use client';

import React from 'react';
import { Container, PageHeader } from '@/components/shared/Container';
import { Badge } from '@/components/shared/Badge';
import { getExperiencesByDomain } from '@/services/experiences/registry';
import { ExperienceGrid } from '@/components/framework/ExperienceGrid';

export default function TestDomainPage() {
  const experiences = getExperiencesByDomain('TEST');

  return (
    <Container>
      <PageHeader
        title="Test Domain"
        subtitle="Cognitive performance benchmarking, latency measurement, and mental metrics."
        badge={<Badge variant="cyan">{experiences.length} Registered Contract</Badge>}
      />

      <ExperienceGrid experiences={experiences} />
    </Container>
  );
}
