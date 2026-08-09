'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceIntro } from '@/components/framework/ExperienceIntro';
import { ErrorState } from '@/components/shared/StateDisplays';
import { InternetDetectiveView } from '@/features/internet-detective';
import { CyberEscapeView } from '@/features/cyber-escape';

export default function InvestigateExperiencePage() {
  const params = useParams();
  const slug = params?.slug as string;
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
    return <InternetDetectiveView experience={experience} />;
  }

  if (slug === 'cyber-escape') {
    return <CyberEscapeView experience={experience} />;
  }

  return (
    <ExperienceContainer>
      <ExperienceIntro experience={experience} />
    </ExperienceContainer>
  );
}
