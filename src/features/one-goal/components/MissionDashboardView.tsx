import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Progress } from '@/components/shared/Progress';
import { Accordion } from '@/components/shared/Accordion';
import { MissionData, TaskItem } from '../types';
import { RotateCcw, Award, FileText, CheckCircle2, Target } from 'lucide-react';

export interface MissionDashboardViewProps {
  mission: MissionData;
  activeTaskId: string;
  onSelectTask: (taskId: string) => void;
  onToggleTaskComplete: (taskId: string) => void;
  onUpdateReflection: (milestoneId: string, reflection: string) => void;
  onFinishMission: () => void;
  onRestartNewGoal: () => void;
}

export const MissionDashboardView: React.FC<MissionDashboardViewProps> = ({
  mission,
  activeTaskId,
  onSelectTask,
  onToggleTaskComplete,
  onUpdateReflection,
  onFinishMission,
  onRestartNewGoal,
}) => {
  // Deterministic progress calculations (100% client-side, zero AI calls)
  const allTasks: TaskItem[] = mission.milestones.flatMap((m) => m.tasks);
  const completedTasksCount = allTasks.filter((t) => t.isCompleted).length;
  const totalTasksCount = allTasks.length;
  const progressPercentage = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const completedMilestonesCount = mission.milestones.filter((m) =>
    m.tasks.every((t) => t.isCompleted)
  ).length;
  const totalMilestonesCount = mission.milestones.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* ───────────────────────────────────────────────────────────── */}
      {/* TOP MISSION PROGRESS HEADER                                    */}
      {/* ───────────────────────────────────────────────────────────── */}
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <Badge variant="cyan">MISSION ROADMAP</Badge>
            <h2 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
              {mission.missionTitle}
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              {mission.missionDescription}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Button variant="secondary" size="sm" onClick={onRestartNewGoal} icon={<RotateCcw size={14} />}>
              New Goal
            </Button>
            <Button variant="primary" size="sm" onClick={onFinishMission} icon={<Award size={14} />}>
              Save Progress
            </Button>
          </div>
        </div>

        {/* Progress Bar & Telemetry */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Progress value={progressPercentage} label="Overall Mission Completion" />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            <span>Tasks Done: {completedTasksCount} / {totalTasksCount}</span>
            <span>Milestones: {completedMilestonesCount} / {totalMilestonesCount}</span>
            <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{progressPercentage}% Complete</span>
          </div>
        </div>
      </GlassCard>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* MILESTONE PHASES (Phase 1 expanded, Phases 2-4 collapsed)      */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
          Execution Milestones & Task Trajectory
        </div>

        {mission.milestones.map((milestone) => {
          const msCompletedTasks = milestone.tasks.filter((t) => t.isCompleted).length;
          const isMilestoneDone = msCompletedTasks === milestone.tasks.length && milestone.tasks.length > 0;
          const isFirstMilestone = milestone.order === 1;

          return (
            <Accordion
              key={milestone.id}
              defaultExpanded={isFirstMilestone || isMilestoneDone}
              title={milestone.title}
              subtitle={milestone.description}
              badge={
                <Badge variant={isMilestoneDone ? 'emerald' : 'cyan'}>
                  {msCompletedTasks}/{milestone.tasks.length} Done
                </Badge>
              }
            >
              {/* Compact Task Checklist */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                {milestone.tasks.map((task) => {
                  const isActive = activeTaskId === task.id;

                  return (
                    <div
                      key={task.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        background: isActive ? 'rgba(56, 189, 248, 0.08)' : 'var(--bg-secondary)',
                        border: '1px solid',
                        borderColor: isActive ? 'var(--accent-cyan)' : 'var(--border-subtle)',
                        borderRadius: 'var(--radius-sm)',
                        transition: 'all var(--transition-fast)',
                      }}
                    >
                      <div
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, cursor: 'pointer' }}
                        onClick={() => onSelectTask(task.id)}
                      >
                        <input
                          type="checkbox"
                          checked={task.isCompleted}
                          onChange={() => onToggleTaskComplete(task.id)}
                          style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--accent-cyan)' }}
                          onClick={(e) => e.stopPropagation()}
                        />

                        <div>
                          <div
                            style={{
                              fontSize: '0.875rem',
                              fontWeight: 600,
                              color: task.isCompleted ? 'var(--text-muted)' : 'var(--text-primary)',
                              textDecoration: task.isCompleted ? 'line-through' : 'none',
                            }}
                          >
                            {task.title}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                            Criteria: {task.completionCriteria}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '12px' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{task.estimatedEffort}</span>
                        <Button
                          variant={isActive ? 'primary' : 'secondary'}
                          size="sm"
                          onClick={() => onSelectTask(task.id)}
                        >
                          {isActive ? 'Active' : 'Focus'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Milestone Reflection Note Input */}
              <div style={{ paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '4px' }}>
                  <FileText size={12} />
                  <span>Milestone Reflection Notes (Optional)</span>
                </div>
                <input
                  type="text"
                  placeholder="Record your key learnings or progress notes..."
                  value={milestone.reflection || ''}
                  onChange={(e) => onUpdateReflection(milestone.id, e.target.value)}
                  style={{
                    width: '100%',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '8px 12px',
                    color: 'var(--text-secondary)',
                    fontSize: '0.8125rem',
                    outline: 'none',
                  }}
                />
              </div>
            </Accordion>
          );
        })}
      </div>
    </div>
  );
};
