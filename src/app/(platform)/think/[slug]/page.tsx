'use client';

import React, { Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceIntro } from '@/components/framework/ExperienceIntro';
import { ErrorState } from '@/components/shared/StateDisplays';
import { ThoughtJudgmentView } from '@/features/thought-judgment';
import { WhatIfView } from '@/features/what-if';
import { ThoughtMatchingView } from '@/features/thought-matching';

function ThinkExperiencePageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug as string;
  const sessionId = searchParams?.get('session') ?? null;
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
    return <ThoughtJudgmentView experience={experience} sessionId={sessionId} />;
  }

  if (slug === 'what-if') {
    return <WhatIfView experience={experience} sessionId={sessionId} />;
  }

  if (slug === 'thought-matching') {
    return <ThoughtMatchingView experience={experience} sessionId={sessionId} />;
  }

  return (
    <ExperienceContainer>
      <ExperienceIntro experience={experience} />
    </ExperienceContainer>
  );
}

export default function ThinkExperiencePage() {
  return (
    <Suspense fallback={null}>
      <ThinkExperiencePageContent />
    </Suspense>
  );
}