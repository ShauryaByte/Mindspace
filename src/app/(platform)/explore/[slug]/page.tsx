'use client';

import React, { Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceIntro } from '@/components/framework/ExperienceIntro';
import { ErrorState } from '@/components/shared/StateDisplays';
import { RabbitHoleView } from '@/features/rabbit-hole';
import { WebsiteTimeMachineView } from '@/features/website-time-machine';
import { YouAreHereView } from '@/features/you-are-here';

function ExploreExperiencePageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug as string;
  const sessionId = searchParams?.get('session') ?? null;
  const experience = getExperienceBySlug(slug);

  if (!experience || experience.domain !== 'EXPLORE') {
    return (
      <ExperienceContainer>
        <ErrorState
          title="Experience Not Found"
          message={`No registered experience matching '${slug}' in the Explore domain.`}
        />
      </ExperienceContainer>
    );
  }

  if (slug === 'rabbit-hole') {
    return <RabbitHoleView experience={experience} />;
  }

  if (slug === 'website-time-machine') {
    return <WebsiteTimeMachineView experience={experience} />;
  }

  if (slug === 'you-are-here') {
    return <YouAreHereView experience={experience} sessionId={sessionId} />;
  }

  return (
    <ExperienceContainer>
      <ExperienceIntro experience={experience} />
    </ExperienceContainer>
  );
}

export default function ExploreExperiencePage() {
  return (
    <Suspense fallback={null}>
      <ExploreExperiencePageContent />
    </Suspense>
  );
}