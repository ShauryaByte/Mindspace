'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ExperienceContract } from '@/types/framework';
import { MissionData, MilestoneItem, TaskItem, GoalInputParams } from './types';
import { ONE_GOAL_PROMPT } from './prompts';
import { validateMissionDataResponse } from './validator';
import { GoalInputForm } from './components/GoalInputForm';
import { CurrentTaskView } from './components/CurrentTaskView';
import { MissionDashboardView } from './components/MissionDashboardView';
import { aiService } from '@/services/ai/aiService';
import { historyService } from '@/services/history/historyService';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';
import { LoadingState, ErrorState } from '@/components/shared/StateDisplays';

export interface OneGoalViewProps {
  experience: ExperienceContract;
  sessionId?: string | null;
}

export const OneGoalView: React.FC<OneGoalViewProps> = ({ experience, sessionId }) => {
  const [goal, setGoal] = useState<string>('Get my first SOC Analyst cybersecurity job');
  const [why, setWhy] = useState<string>('');
  const [timeframe, setTimeframe] = useState<string>('');
  const [constraints, setConstraints] = useState<string>('');

  const [currentMission, setCurrentMission] = useState<MissionData | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef<number>(0);
  const [restoreCompleted, setRestoreCompleted] = useState<boolean>(false);

  // Restore a previously generated mission roadmap from history (NO Gemini request).
  useEffect(() => {
    if (!sessionId) return;

    const entry = historyService.getEntryById(sessionId);
    if (!entry?.session) {
      setError('This history session could not be restored. The stored analysis is no longer available in your browser history.');
      return;
    }

    try {
      const input = entry.session.input as unknown as GoalInputParams;
      const result = validateMissionDataResponse(entry.session.result);
      setGoal(input.goal);
      setWhy(input.why || '');
      setTimeframe(input.timeframe || '');
      setConstraints(input.constraints || '');
      setCurrentMission(result);
      setActiveTaskId(result.milestones[0]?.tasks[0]?.id || '');
      setRestoreCompleted(true);
    } catch {
      setError('This history session could not be restored because the stored analysis data is invalid.');
    }
  }, [sessionId]);

  const executeMissionFetch = useCallback(
    async (inputGoal: string, inputWhy?: string, inputTimeframe?: string, inputConstraints?: string) => {
      const cleanGoal = inputGoal.trim();
      if (!cleanGoal) return;

      const currentRequestId = ++requestIdRef.current;

      // 1. Immediately clear previous mission result and error
      setCurrentMission(null);
      setActiveTaskId('');
      setError(null);
      setIsLoading(true);

      // 2. Synchronize current input parameters
      setGoal(cleanGoal);
      setWhy(inputWhy || '');
      setTimeframe(inputTimeframe || '');
      setConstraints(inputConstraints || '');

      const response = await aiService.executeStructuredTask(
        {
          featureId: 'one-goal',
          promptId: ONE_GOAL_PROMPT.id,
          params: {
            goal: cleanGoal,
            why: inputWhy,
            timeframe: inputTimeframe,
            constraints: inputConstraints,
          },
        },
        validateMissionDataResponse
      );

      // 3. Ignore response if a newer request was initiated
      if (currentRequestId !== requestIdRef.current) return;

      setIsLoading(false);

      if (response.success && response.data) {
        setCurrentMission(response.data);
        const firstTaskId = response.data.milestones[0]?.tasks[0]?.id || '';
        setActiveTaskId(firstTaskId);

        // Record History Entry via shared HistoryService
        historyService.recordHistoryEntry({
          userId: 'usr_dev_01',
          experienceId: experience.id,
          experienceTitle: experience.title,
          action: `Generated mission roadmap for goal: '${cleanGoal.slice(0, 45)}...'`,
          session: {
            input: {
              goal: cleanGoal,
              why: inputWhy || '',
              timeframe: inputTimeframe || '',
              constraints: inputConstraints || '',
            },
            result: response.data as unknown as Record<string, unknown>,
          },
        });
      } else {
        setCurrentMission(null);
        setError(response.error?.message || 'Failed to generate mission roadmap. Please try again.');
      }
    },
    [experience.id, experience.title]
  );

  const handleFormSubmit = (inputGoal: string, inputWhy?: string, inputTimeframe?: string, inputConstraints?: string) => {
    executeMissionFetch(inputGoal, inputWhy, inputTimeframe, inputConstraints);
  };

  // Client-side Task Completion Toggle (Zero AI calls)
  const handleToggleTaskComplete = (taskId: string) => {
    if (!currentMission) return;

    const updatedMilestones = currentMission.milestones.map((milestone) => ({
      ...milestone,
      tasks: milestone.tasks.map((task) =>
        task.id === taskId ? { ...task, isCompleted: !task.isCompleted } : task
      ),
    }));

    setCurrentMission({
      ...currentMission,
      milestones: updatedMilestones,
    });
  };

  // Client-side Reflection Note Update (Zero AI calls)
  const handleUpdateReflection = (milestoneId: string, reflectionText: string) => {
    if (!currentMission) return;

    const updatedMilestones = currentMission.milestones.map((milestone) =>
      milestone.id === milestoneId ? { ...milestone, reflection: reflectionText } : milestone
    );

    setCurrentMission({
      ...currentMission,
      milestones: updatedMilestones,
    });
  };

  const handleFinishMission = () => {
    if (!currentMission) return;

    const allTasks = currentMission.milestones.flatMap((m) => m.tasks);
    const completedCount = allTasks.filter((t) => t.isCompleted).length;

    historyService.recordHistoryEntry({
      userId: 'usr_dev_01',
      experienceId: experience.id,
      experienceTitle: experience.title,
      action: `Saved mission progress for '${currentMission.goalTitle.slice(0, 35)}...' (${completedCount}/${allTasks.length} tasks completed)`,
    });
  };

  // Active Task Helper
  const allTasksList: TaskItem[] = currentMission ? currentMission.milestones.flatMap((m) => m.tasks) : [];
  const activeTaskIndex = allTasksList.findIndex((t) => t.id === activeTaskId);
  const activeTask = activeTaskIndex >= 0 ? allTasksList[activeTaskIndex] : null;
  const activeMilestone = currentMission
    ? currentMission.milestones.find((m) => m.tasks.some((t) => t.id === activeTaskId))
    : null;

  return (
    <ExperienceContainer>
      <ExperienceHeader experience={experience} />

      {/* Input Form for Goal & Context */}
      <GoalInputForm
        key={sessionId && restoreCompleted ? sessionId : 'fresh'}
        initialGoal={goal}
        initialWhy={why}
        initialTimeframe={timeframe}
        initialConstraints={constraints}
        onSubmitGoal={handleFormSubmit}
        isLoading={isLoading}
      />

      {/* Loading State */}
      {isLoading && (
        <LoadingState message="Generating structured 4-phase mission roadmap with concrete milestones and completion criteria..." />
      )}

      {/* Error State */}
      {error && !isLoading && (
        <ErrorState
          title="Mission Generation Error"
          message={error}
          onRetry={() => executeMissionFetch(goal, why, timeframe, constraints)}
        />
      )}

      {/* Mission Execution Views */}
      {currentMission && !isLoading && !error && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Active Task Focus View */}
          {activeTask && activeMilestone && (
            <CurrentTaskView
              milestone={activeMilestone}
              task={activeTask}
              onToggleComplete={handleToggleTaskComplete}
              onNavigatePrev={() => {
                if (activeTaskIndex > 0) setActiveTaskId(allTasksList[activeTaskIndex - 1].id);
              }}
              onNavigateNext={() => {
                if (activeTaskIndex < allTasksList.length - 1) setActiveTaskId(allTasksList[activeTaskIndex + 1].id);
              }}
              hasPrev={activeTaskIndex > 0}
              hasNext={activeTaskIndex < allTasksList.length - 1}
            />
          )}

          {/* Full Mission Dashboard View */}
          <MissionDashboardView
            mission={currentMission}
            activeTaskId={activeTaskId}
            onSelectTask={(id) => setActiveTaskId(id)}
            onToggleTaskComplete={handleToggleTaskComplete}
            onUpdateReflection={handleUpdateReflection}
            onFinishMission={handleFinishMission}
            onRestartNewGoal={() => setCurrentMission(null)}
          />
        </div>
      )}
    </ExperienceContainer>
  );
};

export default OneGoalView;
