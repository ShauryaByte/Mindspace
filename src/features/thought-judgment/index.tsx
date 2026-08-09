'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ExperienceContract } from '@/types/framework';
import { ThoughtAnalysisResponse, ThoughtAnalysisParams } from './types';
import { THOUGHT_JUDGMENT_PROMPT } from './prompts';
import { validateThoughtAnalysisResponse } from './validator';
import { ThoughtInputForm } from './components/ThoughtInputForm';
import { ThoughtAnalysisView } from './components/ThoughtAnalysisView';
import { aiService } from '@/services/ai/aiService';
import { historyService } from '@/services/history/historyService';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';
import { LoadingState, ErrorState } from '@/components/shared/StateDisplays';

export interface ThoughtJudgmentViewProps {
  experience: ExperienceContract;
  sessionId?: string | null;
}

export const ThoughtJudgmentView: React.FC<ThoughtJudgmentViewProps> = ({ experience, sessionId }) => {
  const [thought, setThought] = useState<string>('Remote work makes people less productive than in-office work.');
  const [context, setContext] = useState<string>('');
  const [currentAnalysis, setCurrentAnalysis] = useState<ThoughtAnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef<number>(0);
  const [restoreCompleted, setRestoreCompleted] = useState<boolean>(false);

  // Restore a previously completed analysis from history (NO Gemini request).
  useEffect(() => {
    if (!sessionId) return;

    const entry = historyService.getEntryById(sessionId);
    if (!entry?.session) {
      setError('This history session could not be restored. The stored analysis is no longer available in your browser history.');
      return;
    }

    try {
      const input = entry.session.input as unknown as ThoughtAnalysisParams;
      const result = validateThoughtAnalysisResponse(entry.session.result);
      setThought(input.thought);
      setContext(input.context || '');
      setCurrentAnalysis(result);
      setRestoreCompleted(true);
    } catch {
      setError('This history session could not be restored because the stored analysis data is invalid.');
    }
  }, [sessionId]);

  const executeAnalysisFetch = useCallback(
    async (targetThought: string, targetContext?: string, isStressTest = false) => {
      const cleanThought = targetThought.trim();
      if (!cleanThought) return;

      const currentRequestId = ++requestIdRef.current;

      // 1. Immediately clear previous result and error
      setCurrentAnalysis(null);
      setError(null);
      setIsLoading(true);

      // 2. Synchronize current input parameters
      setThought(cleanThought);
      setContext(targetContext || '');

      const response = await aiService.executeStructuredTask(
        {
          featureId: 'thought-judgment',
          promptId: THOUGHT_JUDGMENT_PROMPT.id,
          params: { thought: cleanThought, context: targetContext, isStressTest },
        },
        validateThoughtAnalysisResponse
      );

      // 3. Ignore response if a newer request was initiated
      if (currentRequestId !== requestIdRef.current) return;

      setIsLoading(false);

      if (response.success && response.data) {
        setCurrentAnalysis(response.data);

        // Record History Entry via shared HistoryService
        historyService.recordHistoryEntry({
          userId: 'usr_dev_01',
          experienceId: experience.id,
          experienceTitle: experience.title,
          action: `Evaluated thought: '${cleanThought.slice(0, 45)}...' (${isStressTest ? 'Stress Test' : 'Standard Analysis'})`,
          session: {
            input: { thought: cleanThought, context: targetContext || '', isStressTest },
            result: response.data as unknown as Record<string, unknown>,
          },
        });
      } else {
        setCurrentAnalysis(null);
        setError(response.error?.message || 'Failed to analyze reasoning. Please try again.');
      }
    },
    [experience.id, experience.title]
  );

  const handleFormSubmit = (inputThought: string, inputContext?: string) => {
    executeAnalysisFetch(inputThought, inputContext, false);
  };

  const handleStressTest = () => {
    executeAnalysisFetch(thought, context || undefined, true);
  };

  return (
    <ExperienceContainer>
      <ExperienceHeader experience={experience} />

      {/* Input Form for Claim & Optional Context */}
      <ThoughtInputForm
        key={sessionId && restoreCompleted ? sessionId : 'fresh'}
        currentThought={thought}
        currentContext={context}
        onSubmitAnalysis={handleFormSubmit}
        isLoading={isLoading}
      />

      {/* Loading State */}
      {isLoading && (
        <LoadingState message="Analyzing argument structure, assumptions, evidence basis, and counterarguments..." />
      )}

      {/* Error State */}
      {error && !isLoading && (
        <ErrorState
          title="Reasoning Analysis Error"
          message={error}
          onRetry={() => executeAnalysisFetch(thought, context || undefined, false)}
        />
      )}

      {/* Analysis Result View */}
      {currentAnalysis && !isLoading && !error && (
        <ThoughtAnalysisView
          data={currentAnalysis}
          onStressTest={handleStressTest}
          isLoading={isLoading}
        />
      )}
    </ExperienceContainer>
  );
};

export default ThoughtJudgmentView;
