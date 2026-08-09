'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceIntro } from '@/components/framework/ExperienceIntro';
import { ErrorState } from '@/components/shared/StateDisplays';
import { HumanBenchmarkView } from '@/features/human-benchmark';

export default function TestExperiencePage() {
  const params = useParams();
  const slug = params?.slug as string;
  const experience = getExperienceBySlug(slug);

  if (!experience || experience.domain !== 'TEST') {
    return (
      <ExperienceContainer>
        <ErrorState
          title="Experience Not Found"
          message={`No registered experience matching '${slug}' in the Test domain.`}
        />
      </ExperienceContainer>
    );
  }

  if (slug === 'human-benchmark') {
    return <HumanBenchmarkView experience={experience} />;
  }

  return (
    <ExperienceContainer>
      <ExperienceIntro experience={experience} />
    </ExperienceContainer>
  );
}
