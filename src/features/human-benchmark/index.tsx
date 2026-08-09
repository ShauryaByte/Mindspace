'use client';

import React, { useState, useCallback } from 'react';
import { ExperienceContract } from '@/types/framework';
import { HumanBenchmarkIntro } from './components/HumanBenchmarkIntro';
import { ReactionArea } from './components/ReactionArea';
import { ReactionSummary } from './components/ReactionSummary';
import { TrialRecord, ReactionSessionSummary } from './types';
import { historyService } from '@/services/history/historyService';
import { scoringService } from '@/services/scoring/scoringService';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';

export interface HumanBenchmarkViewProps {
  experience: ExperienceContract;
}

export const HumanBenchmarkView: React.FC<HumanBenchmarkViewProps> = ({ experience }) => {
  const [featureState, setFeatureState] = useState<'INTRO' | 'ACTIVE_TEST' | 'SUMMARY'>('INTRO');
  const [lastSummary, setLastSummary] = useState<ReactionSessionSummary | null>(null);

  const handleSessionComplete = useCallback(
    (records: TrialRecord[], falseStartCount: number) => {
      const validMsList = records.filter((r) => !r.isFalseStart).map((r) => r.reactionMs);

      if (validMsList.length === 0) return;

      const sum = validMsList.reduce((acc, val) => acc + val, 0);
      const averageMs = Math.round(sum / validMsList.length);
      const fastestMs = Math.min(...validMsList);
      const slowestMs = Math.max(...validMsList);

      const summary: ReactionSessionSummary = {
        validTrialMs: validMsList,
        averageMs,
        fastestMs,
        slowestMs,
        falseStartCount,
        completedAt: new Date().toISOString(),
      };

      setLastSummary(summary);

      // 1. Record History Entry via shared HistoryService
      historyService.recordHistoryEntry({
        userId: 'usr_dev_01',
        experienceId: experience.id,
        experienceTitle: experience.title,
        action: `Completed Reaction Test: Avg ${averageMs} ms (${validMsList.length} trials, ${falseStartCount} false starts)`,
      });

      // 2. Record Score via shared ScoringService
      scoringService.calculateXp(averageMs);

      setFeatureState('SUMMARY');
    },
    [experience.id, experience.title]
  );

  return (
    <ExperienceContainer>
      {featureState === 'INTRO' && (
        <HumanBenchmarkIntro
          experience={experience}
          onStartReactionTest={() => setFeatureState('ACTIVE_TEST')}
        />
      )}

      {featureState === 'ACTIVE_TEST' && (
        <div>
          <ExperienceHeader
            experience={experience}
            onExit={() => setFeatureState('INTRO')}
          />
          <ReactionArea onSessionComplete={handleSessionComplete} />
        </div>
      )}

      {featureState === 'SUMMARY' && lastSummary && (
        <div>
          <ExperienceHeader
            experience={experience}
            onExit={() => setFeatureState('INTRO')}
          />
          <ReactionSummary
            summary={lastSummary}
            onRestart={() => setFeatureState('ACTIVE_TEST')}
          />
        </div>
      )}
    </ExperienceContainer>
  );
};

export default HumanBenchmarkView;
