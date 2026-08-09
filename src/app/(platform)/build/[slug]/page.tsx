'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceIntro } from '@/components/framework/ExperienceIntro';
import { ErrorState } from '@/components/shared/StateDisplays';
import { OneGoalView } from '@/features/one-goal';

export default function BuildExperiencePage() {
  const params = useParams();
  const slug = params?.slug as string;
  const experience = getExperienceBySlug(slug);

  if (!experience || experience.domain !== 'BUILD') {
    return (
      <ExperienceContainer>
        <ErrorState
          title="Experience Not Found"
          message={`No registered experience matching '${slug}' in the Build domain.`}
        />
      </ExperienceContainer>
    );
  }

  if (slug === 'one-goal') {
    return <OneGoalView experience={experience} />;
  }

  return (
    <ExperienceContainer>
      <ExperienceIntro experience={experience} />
    </ExperienceContainer>
  );
}
