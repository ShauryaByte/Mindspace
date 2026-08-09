'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { ExperienceContract } from '@/types/framework';
import {
  InvestigationCase,
  UserEvidenceClassification,
  ContradictionAnalysisResponse,
  FinalEvaluationResponse,
  InternetDetectiveRestoreInput,
} from './types';
import { caseProvider } from './services/caseProvider';
import { validateContradictionResponse, validateFinalEvaluationResponse } from './validator';
import { CaseSelector } from './components/CaseSelector';
import { CaseIntroView } from './components/CaseIntroView';
import { EvidenceBoardView } from './components/EvidenceBoardView';
import { HypothesisWorkspace } from './components/HypothesisWorkspace';
import { FinalEvaluationView } from './components/FinalEvaluationView';
import { aiService } from '@/services/ai/aiService';
import { historyService } from '@/services/history/historyService';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';
import { LoadingState, ErrorState } from '@/components/shared/StateDisplays';

export interface InternetDetectiveViewProps {
  experience: ExperienceContract;
  sessionId?: string | null;
}

type Stage = 'SELECT_CASE' | 'INTRO' | 'INVESTIGATING' | 'HYPOTHESIS' | 'EVALUATION';

export const InternetDetectiveView: React.FC<InternetDetectiveViewProps> = ({ experience, sessionId }) => {
  const [stage, setStage] = useState<Stage>('SELECT_CASE');
  const [activeCaseId, setActiveCaseId] = useState<string>('case_dyn_mirai_2016');

  const [userClassifications, setUserClassifications] = useState<Record<string, UserEvidenceClassification>>({});
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [notebookText, setNotebookText] = useState<string>('');

  const [contradictionAnalysis, setContradictionAnalysis] = useState<ContradictionAnalysisResponse | null>(null);
  const [finalEvaluation, setFinalEvaluation] = useState<FinalEvaluationResponse | null>(null);

  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const cases = caseProvider.getAllCases();
  const activeCase = caseProvider.getCaseById(activeCaseId) || cases[0];

  // Restore a previously completed case evaluation from history (NO Gemini request).
  useEffect(() => {
    if (!sessionId) return;

    const entry = historyService.getEntryById(sessionId);
    if (!entry?.session) {
      setError('This history session could not be restored. The stored analysis is no longer available in your browser history.');
      return;
    }

    try {
      const input = entry.session.input as unknown as InternetDetectiveRestoreInput;
      const evaluation = validateFinalEvaluationResponse(entry.session.result);
      setActiveCaseId(input.caseId);
      setFinalEvaluation(evaluation);
      setStage('EVALUATION');
    } catch {
      setError('This history session could not be restored because the stored analysis data is invalid.');
    }
  }, [sessionId]);

  const handleSelectCase = (caseId: string) => {
    setActiveCaseId(caseId);
    setUserClassifications({});
    setBookmarkedIds(new Set());
    setNotebookText('');
    setContradictionAnalysis(null);
    setFinalEvaluation(null);
    setError(null);
    setStage('INTRO');
  };

  const handleToggleClassification = (evidenceId: string, classification: UserEvidenceClassification) => {
    setUserClassifications((prev) => ({
      ...prev,
      [evidenceId]: classification,
    }));
  };

  const handleToggleBookmark = (evidenceId: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(evidenceId)) next.delete(evidenceId);
      else next.add(evidenceId);
      return next;
    });
  };

  // Explicit Contradiction Analysis AI Action
  const handleFindContradictions = async () => {
    setIsLoadingAi(true);
    setError(null);

    const response = await aiService.executeStructuredTask(
      {
        featureId: 'internet-detective',
        promptId: 'find_contradictions',
        params: { caseId: activeCase.id },
      },
      validateContradictionResponse
    );

    setIsLoadingAi(false);

    if (response.success && response.data) {
      setContradictionAnalysis(response.data);
    } else {
      setError(response.error?.message || 'Failed to analyze evidence contradictions.');
    }
  };

  // Explicit Conclusion Evaluation AI Action
  const handleSubmitConclusion = async (selectedHypothesisId: string, reasoning: string) => {
    setIsLoadingAi(true);
    setError(null);

    const response = await aiService.executeStructuredTask(
      {
        featureId: 'internet-detective',
        promptId: 'evaluate_conclusion',
        params: {
          caseId: activeCase.id,
          selectedHypothesisId,
          userReasoning: reasoning,
        },
      },
      validateFinalEvaluationResponse
    );

    setIsLoadingAi(false);

    if (response.success && response.data) {
      setFinalEvaluation(response.data);
      setStage('EVALUATION');

      const selectedHyp = activeCase.hypotheses.find((h) => h.id === selectedHypothesisId);

      // Record History Entry via shared HistoryService
      historyService.recordHistoryEntry({
        userId: 'usr_dev_01',
        experienceId: experience.id,
        experienceTitle: experience.title,
        action: `Completed case investigation: '${activeCase.title}' (Conclusion: ${selectedHyp?.title || selectedHypothesisId})`,
        session: {
          input: { caseId: activeCase.id, selectedHypothesisId, userReasoning: reasoning },
          result: response.data as unknown as Record<string, unknown>,
        },
      });
    } else {
      setError(response.error?.message || 'Failed to evaluate final conclusion.');
    }
  };

  const handleFinishCase = () => {
    setStage('SELECT_CASE');
  };

  return (
    <ExperienceContainer>
      <ExperienceHeader experience={experience} />

      {/* Stage 1: Case Selector */}
      {stage === 'SELECT_CASE' && (
        <CaseSelector cases={cases} onSelectCase={handleSelectCase} />
      )}

      {/* Stage 2: Case File Intro */}
      {stage === 'INTRO' && (
        <CaseIntroView
          investigationCase={activeCase}
          onBeginInvestigation={() => setStage('INVESTIGATING')}
          onBackToCases={() => setStage('SELECT_CASE')}
        />
      )}

      {/* Stage 3: Evidence Workspace */}
      {stage === 'INVESTIGATING' && (
        <EvidenceBoardView
          investigationCase={activeCase}
          evidenceItems={activeCase.evidenceList}
          userClassifications={userClassifications}
          bookmarkedIds={bookmarkedIds}
          notebookText={notebookText}
          contradictionAnalysis={contradictionAnalysis}
          onToggleClassification={handleToggleClassification}
          onToggleBookmark={handleToggleBookmark}
          onUpdateNotebook={(txt) => setNotebookText(txt)}
          onFindContradictions={handleFindContradictions}
          onProceedToHypothesis={() => setStage('HYPOTHESIS')}
          isLoadingAi={isLoadingAi}
        />
      )}

      {/* Stage 4: Hypothesis Formulation */}
      {stage === 'HYPOTHESIS' && (
        <HypothesisWorkspace
          investigationCase={activeCase}
          onSubmitConclusion={handleSubmitConclusion}
          onBackToBoard={() => setStage('INVESTIGATING')}
          isLoading={isLoadingAi}
        />
      )}

      {/* Stage 5: Final Evaluation Report */}
      {stage === 'EVALUATION' && finalEvaluation && (
        <FinalEvaluationView
          evaluation={finalEvaluation}
          caseTitle={activeCase.title}
          selectedHypothesisTitle={
            activeCase.hypotheses.find((h) => h.id === finalEvaluation.selectedHypothesisId)?.title ||
            finalEvaluation.selectedHypothesisId
          }
          onFinishCase={handleFinishCase}
          onRestartCase={() => setStage('SELECT_CASE')}
        />
      )}

      {/* Error Banner */}
      {error && (
        <div style={{ marginTop: '16px' }}>
          <ErrorState title="Investigation Error" message={error} />
        </div>
      )}
    </ExperienceContainer>
  );
};

export default InternetDetectiveView;
