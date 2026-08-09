'use client';

import React, { useState, useEffect } from 'react';
import { ExperienceContract } from '@/types/framework';
import {
  CyberScenario,
  UserEventMarking,
  HintResponse,
  FinalEvaluationResponse,
  CyberEscapeRestoreInput,
} from './types';
import { scenarioProvider } from './services/scenarioProvider';
import { validateHintResponse, validateFinalEvaluationResponse } from './validator';
import { ScenarioSelector } from './components/ScenarioSelector';
import { AlertModalView } from './components/AlertModalView';
import { SocWorkspace } from './components/SocWorkspace';
import { VerdictWorkspace } from './components/VerdictWorkspace';
import { EvaluationReportView } from './components/EvaluationReportView';
import { aiService } from '@/services/ai/aiService';
import { historyService } from '@/services/history/historyService';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';
import { ErrorState } from '@/components/shared/StateDisplays';

export interface CyberEscapeViewProps {
  experience: ExperienceContract;
  sessionId?: string | null;
}

type Stage = 'SELECT_SCENARIO' | 'ALERT' | 'INVESTIGATING' | 'VERDICT' | 'REPORT';

export const CyberEscapeView: React.FC<CyberEscapeViewProps> = ({ experience, sessionId }) => {
  const [stage, setStage] = useState<Stage>('SELECT_SCENARIO');
  const [activeScenarioId, setActiveScenarioId] = useState<string>('scen_password_spray_01');

  const [userMarkings, setUserMarkings] = useState<Record<string, UserEventMarking>>({});
  const [notebookText, setNotebookText] = useState<string>('');
  const [remainingHints, setRemainingHints] = useState<number>(3);
  const [hintData, setHintData] = useState<HintResponse | null>(null);

  const [finalEvaluation, setFinalEvaluation] = useState<FinalEvaluationResponse | null>(null);
  const [isLoadingHint, setIsLoadingHint] = useState<boolean>(false);
  const [isLoadingEval, setIsLoadingEval] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const scenarios = scenarioProvider.getAllScenarios();
  const activeScenario = scenarioProvider.getScenarioById(activeScenarioId) || scenarios[0];

  // Restore a previously completed investigation verdict from history (NO Gemini request).
  useEffect(() => {
    if (!sessionId) return;

    const entry = historyService.getEntryById(sessionId);
    if (!entry?.session) {
      setError('This history session could not be restored. The stored analysis is no longer available in your browser history.');
      return;
    }

    try {
      const input = entry.session.input as unknown as CyberEscapeRestoreInput;
      const evaluation = validateFinalEvaluationResponse(entry.session.result);
      setActiveScenarioId(input.scenarioId);
      setFinalEvaluation(evaluation);
      setStage('REPORT');
    } catch {
      setError('This history session could not be restored because the stored analysis data is invalid.');
    }
  }, [sessionId]);

  const handleSelectScenario = (scenId: string) => {
    setActiveScenarioId(scenId);
    setUserMarkings({});
    setNotebookText('');
    setRemainingHints(3);
    setHintData(null);
    setFinalEvaluation(null);
    setError(null);
    setStage('ALERT');
  };

  const handleToggleMarking = (eventId: string, marking: UserEventMarking) => {
    setUserMarkings((prev) => ({
      ...prev,
      [eventId]: marking,
    }));
  };

  // Explicit Hint Request AI Action
  const handleAskHint = async () => {
    if (remainingHints <= 0) return;

    setIsLoadingHint(true);
    setError(null);

    const response = await aiService.executeStructuredTask(
      {
        featureId: 'cyber-escape',
        promptId: 'ask_hint',
        params: { scenarioId: activeScenario.id, remainingHints },
      },
      validateHintResponse
    );

    setIsLoadingHint(false);

    if (response.success && response.data) {
      setHintData(response.data);
      setRemainingHints((prev) => Math.max(0, prev - 1));
    } else {
      setError(response.error?.message || 'Failed to fetch SOC investigation hint.');
    }
  };

  // Explicit Verdict Submission AI Action
  const handleSubmitVerdict = async (
    selectedHypothesisId: string,
    selectedResponseActionId: string,
    analystNotes: string
  ) => {
    setIsLoadingEval(true);
    setError(null);

    const response = await aiService.executeStructuredTask(
      {
        featureId: 'cyber-escape',
        promptId: 'evaluate_investigation',
        params: {
          scenarioId: activeScenario.id,
          selectedHypothesisId,
          selectedResponseActionId,
          analystNotes,
        },
      },
      validateFinalEvaluationResponse
    );

    setIsLoadingEval(false);

    if (response.success && response.data) {
      setFinalEvaluation(response.data);
      setStage('REPORT');

      // Record History Entry via shared HistoryService
      historyService.recordHistoryEntry({
        userId: 'usr_dev_01',
        experienceId: experience.id,
        experienceTitle: experience.title,
        action: `Completed SOC Incident Investigation: '${activeScenario.title}' (Verdict: ${response.data.overallVerdict})`,
        session: {
          input: {
            scenarioId: activeScenario.id,
            selectedHypothesisId,
            selectedResponseActionId,
            analystNotes,
          },
          result: response.data as unknown as Record<string, unknown>,
        },
      });
    } else {
      setError(response.error?.message || 'Failed to evaluate SOC investigation verdict.');
    }
  };

  const handleFinishScenario = () => {
    setStage('SELECT_SCENARIO');
  };

  return (
    <ExperienceContainer>
      <ExperienceHeader experience={experience} />

      {/* Stage 1: Scenario Selector */}
      {stage === 'SELECT_SCENARIO' && (
        <ScenarioSelector scenarios={scenarios} onSelectScenario={handleSelectScenario} />
      )}

      {/* Stage 2: Security Alert Screen */}
      {stage === 'ALERT' && (
        <AlertModalView
          scenario={activeScenario}
          onBeginInvestigation={() => setStage('INVESTIGATING')}
          onBackToScenarios={() => setStage('SELECT_SCENARIO')}
        />
      )}

      {/* Stage 3: SOC Telemetry Console Workspace */}
      {stage === 'INVESTIGATING' && (
        <SocWorkspace
          scenario={activeScenario}
          userMarkings={userMarkings}
          notebookText={notebookText}
          remainingHints={remainingHints}
          hintData={hintData}
          onToggleMarking={handleToggleMarking}
          onUpdateNotebook={(txt) => setNotebookText(txt)}
          onAskHint={handleAskHint}
          onProceedToVerdict={() => setStage('VERDICT')}
          isLoadingHint={isLoadingHint}
        />
      )}

      {/* Stage 4: Verdict Formulation Workspace */}
      {stage === 'VERDICT' && (
        <VerdictWorkspace
          scenario={activeScenario}
          onSubmitVerdict={handleSubmitVerdict}
          onBackToWorkspace={() => setStage('INVESTIGATING')}
          isLoading={isLoadingEval}
        />
      )}

      {/* Stage 5: Evaluation Report */}
      {stage === 'REPORT' && finalEvaluation && (
        <EvaluationReportView
          evaluation={finalEvaluation}
          scenarioTitle={activeScenario.title}
          onFinishScenario={handleFinishScenario}
          onRestartScenario={() => setStage('SELECT_SCENARIO')}
        />
      )}

      {/* Error Banner */}
      {error && (
        <div style={{ marginTop: '16px' }}>
          <ErrorState title="SOC Simulator Error" message={error} />
        </div>
      )}
    </ExperienceContainer>
  );
};

export default CyberEscapeView;
