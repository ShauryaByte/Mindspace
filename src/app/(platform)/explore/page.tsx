'use client';

import React from 'react';
import { Container, PageHeader } from '@/components/shared/Container';
import { Badge } from '@/components/shared/Badge';
import { getExperiencesByDomain } from '@/services/experiences/registry';
import { ExperienceGrid } from '@/components/framework/ExperienceGrid';

export default function ExploreDomainPage() {
  const experiences = getExperiencesByDomain('EXPLORE');

  return (
    <Container>
      <PageHeader
        title="Explore Domain"
        subtitle="Deep-dive curiosity paths, web archives, and spatial orientation."
        badge={<Badge variant="cyan">{experiences.length} Registered Contracts</Badge>}
      />

      <ExperienceGrid experiences={experiences} />
    </Container>
  );
}
