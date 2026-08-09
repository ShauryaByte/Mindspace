'use client';

import React, { Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceIntro } from '@/components/framework/ExperienceIntro';
import { ErrorState } from '@/components/shared/StateDisplays';
import { OneGoalView } from '@/features/one-goal';

function BuildExperiencePageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug as string;
  const sessionId = searchParams?.get('session') ?? null;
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
    return <OneGoalView experience={experience} sessionId={sessionId} />;
  }

  return (
    <ExperienceContainer>
      <ExperienceIntro experience={experience} />
    </ExperienceContainer>
  );
}

export default function BuildExperiencePage() {
  return (
    <Suspense fallback={null}>
      <BuildExperiencePageContent />
    </Suspense>
  );
}