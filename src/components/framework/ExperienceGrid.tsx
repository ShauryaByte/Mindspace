import React from 'react';
import { ExperienceContract } from '@/types/framework';
import { ExperienceCard } from './ExperienceCard';

export interface ExperienceGridProps {
  experiences: ExperienceContract[];
}

export const ExperienceGrid: React.FC<ExperienceGridProps> = ({ experiences }) => {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '20px',
      }}
    >
      {experiences.map((exp) => (
        <ExperienceCard key={exp.id} experience={exp} />
      ))}
    </div>
  );
};
