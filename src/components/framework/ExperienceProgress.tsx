import React from 'react';
import { Progress } from '@/components/shared/Progress';
import { ExperienceState } from '@/types/framework';

export interface ExperienceProgressProps {
  currentStep?: number;
  totalSteps?: number;
  state?: ExperienceState;
  label?: string;
}

export const ExperienceProgress: React.FC<ExperienceProgressProps> = ({
  currentStep = 1,
  totalSteps = 5,
  state,
  label,
}) => {
  const percentage = Math.min(100, Math.max(0, (currentStep / totalSteps) * 100));

  return (
    <div style={{ marginBottom: '20px' }}>
      <Progress
        value={percentage}
        label={label || `Step ${currentStep} of ${totalSteps} ${state ? `(${state})` : ''}`}
        showPercentage={false}
      />
    </div>
  );
};
