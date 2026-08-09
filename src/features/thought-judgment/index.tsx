'use client';

import React, { useState, useCallback } from 'react';
import { ExperienceContract } from '@/types/framework';
import { ThoughtAnalysisResponse } from './types';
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
}

export const ThoughtJudgmentView: React.FC<ThoughtJudgmentViewProps> = ({ experience }) => {
  const [thought, setThought] = useState<string>('Remote work makes people less productive than in-office work.');
  const [context, setContext] = useState<string>('Considering company-wide policy decisions for engineering teams.');
  const [currentAnalysis, setCurrentAnalysis] = useState<ThoughtAnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const executeAnalysisFetch = useCallback(
    async (targetThought: string, targetContext?: string, isStressTest = false) => {
      const cleanThought = targetThought.trim();
      if (!cleanThought) return;

      setIsLoading(true);
      setError(null);

      const response = await aiService.executeStructuredTask(
        {
          featureId: 'thought-judgment',
          promptId: THOUGHT_JUDGMENT_PROMPT.id,
          params: { thought: cleanThought, context: targetContext, isStressTest },
        },
        validateThoughtAnalysisResponse
      );

      setIsLoading(false);

      if (response.success && response.data) {
        setCurrentAnalysis(response.data);
        setThought(cleanThought);
        setContext(targetContext || '');

        // Record History Entry via shared HistoryService
        historyService.recordHistoryEntry({
          userId: 'usr_dev_01',
          experienceId: experience.id,
          experienceTitle: experience.title,
          action: `Evaluated thought: '${cleanThought.slice(0, 45)}...' (${isStressTest ? 'Stress Test' : 'Standard Analysis'})`,
        });
      } else {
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
