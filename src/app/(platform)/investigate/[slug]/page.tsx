'use client';

import React, { Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceIntro } from '@/components/framework/ExperienceIntro';
import { ErrorState } from '@/components/shared/StateDisplays';
import { InternetDetectiveView } from '@/features/internet-detective';
import { CyberEscapeView } from '@/features/cyber-escape';

function InvestigateExperiencePageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug as string;
  const sessionId = searchParams?.get('session') ?? null;
  const experience = getExperienceBySlug(slug);

  if (!experience || experience.domain !== 'INVESTIGATE') {
    return (
      <ExperienceContainer>
        <ErrorState
          title="Experience Not Found"
          message={`No registered experience matching '${slug}' in the Investigate domain.`}
        />
      </ExperienceContainer>
    );
  }

  if (slug === 'internet-detective') {
    return <InternetDetectiveView experience={experience} sessionId={sessionId} />;
  }

  if (slug === 'cyber-escape') {
    return <CyberEscapeView experience={experience} sessionId={sessionId} />;
  }

  return (
    <ExperienceContainer>
      <ExperienceIntro experience={experience} />
    </ExperienceContainer>
  );
}

export default function InvestigateExperiencePage() {
  return (
    <Suspense fallback={null}>
      <InvestigateExperiencePageContent />
    </Suspense>
  );
}