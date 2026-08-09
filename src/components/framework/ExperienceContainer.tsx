import React from 'react';
import { Container } from '@/components/shared/Container';

export interface ExperienceContainerProps {
  children: React.ReactNode;
  maxWidth?: number;
}

export const ExperienceContainer: React.FC<ExperienceContainerProps> = ({
  children,
  maxWidth = 1000,
}) => {
  return (
    <Container>
      <div style={{ maxWidth: `${maxWidth}px`, margin: '0 auto' }}>
        {children}
      </div>
    </Container>
  );
};
