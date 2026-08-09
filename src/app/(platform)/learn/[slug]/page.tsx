'use client';

import React, { Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceIntro } from '@/components/framework/ExperienceIntro';
import { ErrorState } from '@/components/shared/StateDisplays';
import { ExplainLikeFiveView } from '@/features/explain-like-five';

function LearnExperiencePageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug as string;
  const sessionId = searchParams?.get('session') ?? null;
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
    return <ExplainLikeFiveView experience={experience} sessionId={sessionId} />;
  }

  return (
    <ExperienceContainer>
      <ExperienceIntro experience={experience} />
    </ExperienceContainer>
  );
}

export default function LearnExperiencePage() {
  return (
    <Suspense fallback={null}>
      <LearnExperiencePageContent />
    </Suspense>
  );
}