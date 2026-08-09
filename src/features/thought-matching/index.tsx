'use client';

import React, { useState, useCallback, useRef } from 'react';
import { ExperienceContract } from '@/types/framework';
import { ThoughtComparisonResponse } from './types';
import { THOUGHT_MATCHING_PROMPT } from './prompts';
import { validateThoughtComparisonResponse } from './validator';
import { ThoughtMatchingInputForm } from './components/ThoughtMatchingInputForm';
import { ThoughtMatchingAnalysisView } from './components/ThoughtMatchingAnalysisView';
import { aiService } from '@/services/ai/aiService';
import { historyService } from '@/services/history/historyService';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';
import { LoadingState, ErrorState } from '@/components/shared/StateDisplays';

export interface ThoughtMatchingViewProps {
  experience: ExperienceContract;
}

export const ThoughtMatchingView: React.FC<ThoughtMatchingViewProps> = ({ experience }) => {
  const [thoughtA, setThoughtA] = useState<string>('Remote work improves employee productivity because individuals can control their environment and deep focus blocks.');
  const [contextA, setContextA] = useState<string>('Focusing on individual contributor software engineering roles.');
  const [thoughtB, setThoughtB] = useState<string>('Remote work reduces overall productivity because employees lack physical accountability and spontaneous collaboration.');
  const [contextB, setContextB] = useState<string>('Focusing on team-wide creative and administrative alignment.');
  const [currentComparison, setCurrentComparison] = useState<ThoughtComparisonResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef<number>(0);

  const executeComparisonFetch = useCallback(
    async (inputA: string, ctxA?: string, inputB?: string, ctxB?: string) => {
      const cleanA = inputA.trim();
      const cleanB = (inputB || '').trim();
      if (!cleanA || !cleanB) return;

      const currentRequestId = ++requestIdRef.current;

      // 1. Immediately clear previous result and error
      setCurrentComparison(null);
      setError(null);
      setIsLoading(true);

      // 2. Synchronize current input parameters
      setThoughtA(cleanA);
      setContextA(ctxA || '');
      setThoughtB(cleanB);
      setContextB(ctxB || '');

      const response = await aiService.executeStructuredTask(
        {
          featureId: 'thought-matching',
          promptId: THOUGHT_MATCHING_PROMPT.id,
          params: { thoughtA: cleanA, contextA: ctxA, thoughtB: cleanB, contextB: ctxB },
        },
        validateThoughtComparisonResponse
      );

      // 3. Ignore response if a newer request was initiated
      if (currentRequestId !== requestIdRef.current) return;

      setIsLoading(false);

      if (response.success && response.data) {
        setCurrentComparison(response.data);

        // Record History Entry via shared HistoryService
        historyService.recordHistoryEntry({
          userId: 'usr_dev_01',
          experienceId: experience.id,
          experienceTitle: experience.title,
          action: `Compared ideas: '${cleanA.slice(0, 30)}...' vs '${cleanB.slice(0, 30)}...' (${response.data.relationshipCategory})`,
        });
      } else {
        setCurrentComparison(null);
        setError(response.error?.message || 'Failed to compare thoughts. Please try again.');
      }
    },
    [experience.id, experience.title]
  );

  const handleFormSubmit = (inputA: string, ctxA?: string, inputB?: string, ctxB?: string) => {
    executeComparisonFetch(inputA, ctxA, inputB, ctxB);
  };

  const handleFinishComparison = () => {
    if (!currentComparison) return;

    historyService.recordHistoryEntry({
      userId: 'usr_dev_01',
      experienceId: experience.id,
      experienceTitle: experience.title,
      action: `Completed idea comparison: '${thoughtA.slice(0, 30)}...' vs '${thoughtB.slice(0, 30)}...'`,
    });

    setCurrentComparison(null);
  };

  return (
    <ExperienceContainer>
      <ExperienceHeader experience={experience} />

      {/* Input Form for Thought A & Thought B */}
      <ThoughtMatchingInputForm
        initialThoughtA={thoughtA}
        initialContextA={contextA}
        initialThoughtB={thoughtB}
        initialContextB={contextB}
        onSubmitComparison={handleFormSubmit}
        isLoading={isLoading}
      />

      {/* Loading State */}
      {isLoading && (
        <LoadingState message="Analyzing structural overlap, shared premises, differing priorities, and convergence conditions..." />
      )}

      {/* Error State */}
      {error && !isLoading && (
        <ErrorState
          title="Idea Comparison Error"
          message={error}
          onRetry={() => executeComparisonFetch(thoughtA, contextA, thoughtB, contextB)}
        />
      )}

      {/* Comparison Result View */}
      {currentComparison && !isLoading && !error && (
        <ThoughtMatchingAnalysisView
          data={currentComparison}
          onFinishComparison={handleFinishComparison}
          onRestartComparison={() => setCurrentComparison(null)}
          isLoading={isLoading}
        />
      )}
    </ExperienceContainer>
  );
};

export default ThoughtMatchingView;
