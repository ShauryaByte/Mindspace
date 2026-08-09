'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceIntro } from '@/components/framework/ExperienceIntro';
import { ErrorState } from '@/components/shared/StateDisplays';
import { ExplainLikeFiveView } from '@/features/explain-like-five';

export default function LearnExperiencePage() {
  const params = useParams();
  const slug = params?.slug as string;
  const experience = getExperienceBySlug(slug);

  if (!experience || experience.domain !== 'LEARN') {
    return (
      <ExperienceContainer>
        <ErrorState
          title="Experience Not Found"
          message={`No registered experience matching '${slug}' in the Learn domain.`}
        />
      </ExperienceContainer>
    );
  }

  if (slug === 'explain-it-like-im-five') {
    return <ExplainLikeFiveView experience={experience} />;
  }

  return (
    <ExperienceContainer>
      <ExperienceIntro experience={experience} />
    </ExperienceContainer>
  );
}
