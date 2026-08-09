'use client';

import React, { Suspense } from 'react';
import { NaturalWritingView } from '@/features/natural-writing';
import { getExperienceBySlug } from '@/services/experiences/registry';
import { LoadingState } from '@/components/shared/StateDisplays';

export default function NaturalWritingPage() {
  const experience = getExperienceBySlug('natural-writing')!;

  return (
    <Suspense fallback={<LoadingState message="Initializing Natural Writing Instrument..." />}>
      <NaturalWritingView experience={experience} />
    </Suspense>
  );
}
