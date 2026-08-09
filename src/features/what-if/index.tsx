'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ExperienceContract } from '@/types/framework';
import { ScenarioAnalysisResponse, ScenarioAnalysisParams } from './types';
import { WHAT_IF_PROMPT } from './prompts';
import { validateScenarioAnalysisResponse } from './validator';
import { ScenarioInputForm } from './components/ScenarioInputForm';
import { ScenarioAnalysisView } from './components/ScenarioAnalysisView';
import { aiService } from '@/services/ai/aiService';
import { historyService } from '@/services/history/historyService';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';
import { LoadingState, ErrorState } from '@/components/shared/StateDisplays';

export interface WhatIfViewProps {
  experience: ExperienceContract;
  sessionId?: string | null;
}

export const WhatIfView: React.FC<WhatIfViewProps> = ({ experience, sessionId }) => {
  const [scenario, setScenario] = useState<string>('What if internet access disappeared globally tomorrow?');
  const [context, setContext] = useState<string>('');
  const [currentAnalysis, setCurrentAnalysis] = useState<ScenarioAnalysisResponse | null>(null);
  const [exploredBranchIds, setExploredBranchIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef<number>(0);
  const [restoreCompleted, setRestoreCompleted] = useState<boolean>(false);

  // Restore a previously completed scenario simulation from history (NO Gemini request).
  useEffect(() => {
    if (!sessionId) return;

    const entry = historyService.getEntryById(sessionId);
    if (!entry?.session) {
      setError('This history session could not be restored. The stored analysis is no longer available in your browser history.');
      return;
    }

    try {
      const input = entry.session.input as unknown as ScenarioAnalysisParams;
      const result = validateScenarioAnalysisResponse(entry.session.result);
      setScenario(input.scenario);
      setContext(input.context || '');
      setExploredBranchIds(new Set());
      setCurrentAnalysis(result);
      setRestoreCompleted(true);
    } catch {
      setError('This history session could not be restored because the stored analysis data is invalid.');
    }
  }, [sessionId]);

  const executeScenarioFetch = useCallback(
    async (targetScenario: string, targetContext?: string, branchId?: string) => {
      const cleanScenario = targetScenario.trim();
      if (!cleanScenario) return;

      const currentRequestId = ++requestIdRef.current;

      // 1. Immediately clear previous result and error
      setCurrentAnalysis(null);
      setError(null);
      setIsLoading(true);

      // 2. Synchronize current input parameters
      setScenario(cleanScenario);
      setContext(targetContext || '');

      const response = await aiService.executeStructuredTask(
        {
          featureId: 'what-if',
          promptId: WHAT_IF_PROMPT.id,
          params: { scenario: cleanScenario, context: targetContext, exploredBranchId: branchId },
        },
        validateScenarioAnalysisResponse
      );

      // 3. Ignore response if a newer request was initiated
      if (currentRequestId !== requestIdRef.current) return;

      setIsLoading(false);

      if (response.success && response.data) {
        setCurrentAnalysis(response.data);

        if (branchId) {
          setExploredBranchIds((prev) => new Set([...prev, branchId]));
        }

        // Record History Entry via shared HistoryService
        historyService.recordHistoryEntry({
          userId: 'usr_dev_01',
          experienceId: experience.id,
          experienceTitle: experience.title,
          action: `Simulated hypothetical scenario: '${cleanScenario.slice(0, 45)}...' (${branchId ? `Explored Branch ${branchId}` : 'Root Scenario'})`,
          session: {
            input: { scenario: cleanScenario, context: targetContext || '', exploredBranchId: branchId || '' },
            result: response.data as unknown as Record<string, unknown>,
          },
        });
      } else {
        setCurrentAnalysis(null);
        setError(response.error?.message || 'Failed to simulate scenario consequences. Please try again.');
      }
    },
    [experience.id, experience.title]
  );

  const handleFormSubmit = (inputScenario: string, inputContext?: string) => {
    setExploredBranchIds(new Set());
    executeScenarioFetch(inputScenario, inputContext);
  };

  const handleExploreBranch = (branchId: string) => {
    executeScenarioFetch(scenario, context || undefined, branchId);
  };

  const handleFinishScenario = () => {
    if (!currentAnalysis) return;

    historyService.recordHistoryEntry({
      userId: 'usr_dev_01',
      experienceId: experience.id,
      experienceTitle: experience.title,
      action: `Completed scenario exploration: '${scenario.slice(0, 45)}...' (${exploredBranchIds.size} branches explored)`,
    });

    setCurrentAnalysis(null);
  };

  return (
    <ExperienceContainer>
      <ExperienceHeader experience={experience} />

      {/* Input Form for Scenario & Optional Context */}
      <ScenarioInputForm
        key={sessionId && restoreCompleted ? sessionId : 'fresh'}
        currentScenario={scenario}
        currentContext={context}
        onSubmitScenario={handleFormSubmit}
        isLoading={isLoading}
      />

      {/* Loading State */}
      {isLoading && (
        <LoadingState message="Simulating first-order consequences, second-order effects, trade-offs, and alternative branches..." />
      )}

      {/* Error State */}
      {error && !isLoading && (
        <ErrorState
          title="Scenario Simulation Error"
          message={error}
          onRetry={() => executeScenarioFetch(scenario, context || undefined)}
        />
      )}

      {/* Analysis Result View */}
      {currentAnalysis && !isLoading && !error && (
        <ScenarioAnalysisView
          data={currentAnalysis}
          onExploreBranch={handleExploreBranch}
          onFinishScenario={handleFinishScenario}
          onRestartScenario={() => setCurrentAnalysis(null)}
          isLoading={isLoading}
        />
      )}
    </ExperienceContainer>
  );
};

export default WhatIfView;
