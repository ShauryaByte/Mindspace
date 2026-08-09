'use client';

import React from 'react';
import { Container, PageHeader } from '@/components/shared/Container';
import { Badge } from '@/components/shared/Badge';
import { getExperiencesByDomain } from '@/services/experiences/registry';
import { ExperienceGrid } from '@/components/framework/ExperienceGrid';

export default function BuildDomainPage() {
  const experiences = getExperiencesByDomain('BUILD');

  return (
    <Container>
      <PageHeader
        title="Build Domain"
        subtitle="Focused execution tracking and single-goal progression systems."
        badge={<Badge variant="cyan">{experiences.length} Registered Contract</Badge>}
      />

      <ExperienceGrid experiences={experiences} />
    </Container>
  );
}
