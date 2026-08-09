'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { ExperienceContract } from '@/types/framework';
import { NaturalWritingParams, NaturalWritingResponse, WritingMode, ComplexityLevel } from './types';
import { WritingInputForm } from './components/WritingInputForm';
import { WritingResultView } from './components/WritingResultView';
import { aiService } from '@/services/ai/aiService';
import { historyService } from '@/services/history/historyService';
import { validateNaturalWritingResponse } from './validator';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';
import { LoadingState, ErrorState } from '@/components/shared/StateDisplays';

export interface NaturalWritingViewProps {
  experience: ExperienceContract;
}

export const NaturalWritingView: React.FC<NaturalWritingViewProps> = ({ experience }) => {
  const searchParams = useSearchParams();
  const historyId = searchParams.get('historyId');

  const [currentResult, setCurrentResult] = useState<NaturalWritingResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastParams, setLastParams] = useState<NaturalWritingParams | null>(null);

  const requestIdRef = useRef<number>(0);

  // History session re-hydration (restores past result without calling Gemini)
  useEffect(() => {
    if (!historyId) return;

    const entry = historyService.getEntryById(historyId);
    if (entry?.session?.result) {
      try {
        const validated = validateNaturalWritingResponse(entry.session.result);
        setCurrentResult(validated);
        setIsLoading(false);
        setError(null);
      } catch {
        setError('Historical record could not be restored.');
      }
    }
  }, [historyId]);

  const handleExecuteRewrite = useCallback(
    async (text: string, mode: WritingMode, complexity: ComplexityLevel) => {
      const cleanText = text.trim();
      if (!cleanText) return;

      const params: NaturalWritingParams = { text: cleanText, mode, complexity };
      setLastParams(params);

      // Increment sequence token to prevent out-of-order race updates
      const currentRequestId = ++requestIdRef.current;

      setIsLoading(true);
      setError(null);
      setCurrentResult(null);

      try {
        const response = await aiService.executeStructuredTask(
          {
            featureId: 'natural-writing',
            promptId: 'natural_writing_v1',
            params: { text: cleanText, mode, complexity },
          },
          validateNaturalWritingResponse
        );

        // Ignore stale async response if another request was triggered
        if (currentRequestId !== requestIdRef.current) return;

        if (response.success && response.data) {
          const validated = response.data;
          validated.originalText = cleanText;
          validated.mode = mode;
          validated.complexity = complexity;

          setCurrentResult(validated);

          // Record entry in shared history service
          historyService.recordHistoryEntry({
            userId: 'usr_dev_01',
            experienceId: experience.id,
            experienceTitle: experience.title,
            action: `Refined writing in ${mode} mode (L${complexity})`,
            session: {
              input: params as unknown as Record<string, unknown>,
              result: validated as unknown as Record<string, unknown>,
            },
          });
        } else {
          setError(response.error?.message || 'Failed to refine text.');
        }
      } catch (err: unknown) {
        if (currentRequestId !== requestIdRef.current) return;
        const msg = err instanceof Error ? err.message : 'AI refinement request failed.';
        setError(msg);
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    [experience]
  );

  const handleRetry = () => {
    if (lastParams) {
      handleExecuteRewrite(lastParams.text, lastParams.mode, lastParams.complexity);
    }
  };

  const handleRestart = () => {
    setCurrentResult(null);
    setError(null);
  };

  return (
    <ExperienceContainer>
      <ExperienceHeader experience={experience} />

      {isLoading && <LoadingState message="Refining writing cadence, grammar, and natural expression..." />}

      {error && !isLoading && (
        <ErrorState
          title="Refinement Unsuccessful"
          message={error}
          onRetry={lastParams ? handleRetry : undefined}
        />
      )}

      {!isLoading && !error && !currentResult && (
        <WritingInputForm onSubmit={handleExecuteRewrite} isLoading={isLoading} />
      )}

      {!isLoading && !error && currentResult && (
        <WritingResultView result={currentResult} onRestart={handleRestart} />
      )}
    </ExperienceContainer>
  );
};
