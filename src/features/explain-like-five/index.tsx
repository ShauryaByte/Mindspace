'use client';

import React, { useState, useCallback, useRef } from 'react';
import { ExperienceContract } from '@/types/framework';
import { ComplexityLevel, ExplanationResponseData } from './types';
import { EXPLAIN_CONCEPT_PROMPT } from './prompts';
import { validateExplanationResponse } from './validator';
import { ComplexitySelector } from './components/ComplexitySelector';
import { TopicInputForm } from './components/TopicInputForm';
import { ExplanationView } from './components/ExplanationView';
import { aiService } from '@/services/ai/aiService';
import { historyService } from '@/services/history/historyService';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';
import { LoadingState, ErrorState } from '@/components/shared/StateDisplays';

export interface ExplainLikeFiveViewProps {
  experience: ExperienceContract;
}

export const ExplainLikeFiveView: React.FC<ExplainLikeFiveViewProps> = ({ experience }) => {
  const [topic, setTopic] = useState<string>('DNS (Domain Name System)');
  const [selectedLevel, setSelectedLevel] = useState<ComplexityLevel>('BEGINNER');
  const [currentExplanation, setCurrentExplanation] = useState<ExplanationResponseData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef<number>(0);

  const executeExplanationFetch = useCallback(
    async (targetTopic: string, targetLevel: ComplexityLevel) => {
      const cleanTopic = targetTopic.trim();
      if (!cleanTopic) return;

      const currentRequestId = ++requestIdRef.current;

      // 1. Immediately clear previous result and error
      setCurrentExplanation(null);
      setError(null);
      setIsLoading(true);

      // 2. Synchronize current input parameters
      setTopic(cleanTopic);
      setSelectedLevel(targetLevel);

      const response = await aiService.executeStructuredTask(
        {
          featureId: 'explain-it-like-im-five',
          promptId: EXPLAIN_CONCEPT_PROMPT.id,
          params: { topic: cleanTopic, level: targetLevel },
        },
        validateExplanationResponse
      );

      // 3. Ignore response if a newer request was initiated
      if (currentRequestId !== requestIdRef.current) return;

      setIsLoading(false);

      if (response.success && response.data) {
        setCurrentExplanation(response.data);

        // Record History Entry via shared HistoryService
        historyService.recordHistoryEntry({
          userId: 'usr_dev_01',
          experienceId: experience.id,
          experienceTitle: experience.title,
          action: `Generated explanation for '${cleanTopic}' at ${targetLevel} level`,
        });
      } else {
        setCurrentExplanation(null);
        setError(response.error?.message || 'Failed to generate explanation. Please try again.');
      }
    },
    [experience.id, experience.title]
  );

  const handleLevelChange = (level: ComplexityLevel) => {
    setSelectedLevel(level);
  };

  const handleFormSubmit = (inputTopic: string, level: ComplexityLevel) => {
    executeExplanationFetch(inputTopic, level);
  };

  const handleGoDeeper = (nextLevel: ComplexityLevel) => {
    executeExplanationFetch(topic, nextLevel);
  };

  const handleExploreFollowUp = (questionText: string) => {
    executeExplanationFetch(questionText, selectedLevel);
  };

  return (
    <ExperienceContainer>
      <ExperienceHeader experience={experience} />

      {/* 5-Tier Complexity Level Selector */}
      <ComplexitySelector
        selectedLevel={selectedLevel}
        onSelectLevel={handleLevelChange}
        disabled={isLoading}
      />

      {/* Topic Input Form */}
      <TopicInputForm
        currentTopic={topic}
        selectedLevel={selectedLevel}
        onSubmitExplanation={handleFormSubmit}
        isLoading={isLoading}
      />

      {/* Loading State */}
      {isLoading && (
        <LoadingState message={`Generating ${selectedLevel} level explanation for '${topic}'...`} />
      )}

      {/* Error State */}
      {error && !isLoading && (
        <ErrorState
          title="Explanation Generation Error"
          message={error}
          onRetry={() => executeExplanationFetch(topic, selectedLevel)}
        />
      )}

      {/* Explanation View */}
      {currentExplanation && !isLoading && !error && (
        <ExplanationView
          data={currentExplanation}
          onGoDeeper={handleGoDeeper}
          onExploreFollowUp={handleExploreFollowUp}
          isLoading={isLoading}
        />
      )}
    </ExperienceContainer>
  );
};

export default ExplainLikeFiveView;
