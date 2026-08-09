'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceIntro } from '@/components/framework/ExperienceIntro';
import { ErrorState } from '@/components/shared/StateDisplays';
import { ThoughtJudgmentView } from '@/features/thought-judgment';
import { WhatIfView } from '@/features/what-if';
import { ThoughtMatchingView } from '@/features/thought-matching';

export default function ThinkExperiencePage() {
  const params = useParams();
  const slug = params?.slug as string;
  const experience = getExperienceBySlug(slug);

  if (!experience || experience.domain !== 'THINK') {
    return (
      <ExperienceContainer>
        <ErrorState
          title="Experience Not Found"
          message={`No registered experience matching '${slug}' in the Think domain.`}
        />
      </ExperienceContainer>
    );
  }

  if (slug === 'thought-judgment') {
    return <ThoughtJudgmentView experience={experience} />;
  }

  if (slug === 'what-if') {
    return <WhatIfView experience={experience} />;
  }

  if (slug === 'thought-matching') {
    return <ThoughtMatchingView experience={experience} />;
  }

  return (
    <ExperienceContainer>
      <ExperienceIntro experience={experience} />
    </ExperienceContainer>
  );
}
