'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceIntro } from '@/components/framework/ExperienceIntro';
import { ErrorState } from '@/components/shared/StateDisplays';
import { RabbitHoleView } from '@/features/rabbit-hole';
import { WebsiteTimeMachineView } from '@/features/website-time-machine';
import { YouAreHereView } from '@/features/you-are-here';

export default function ExploreExperiencePage() {
  const params = useParams();
  const slug = params?.slug as string;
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
    return <YouAreHereView experience={experience} />;
  }

  return (
    <ExperienceContainer>
      <ExperienceIntro experience={experience} />
    </ExperienceContainer>
  );
}
