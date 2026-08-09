import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Progress } from '@/components/shared/Progress';
import { MissionData, TaskItem, MilestoneItem } from '../types';
import { Target, CheckCircle2, Clock, RotateCcw, Award, ChevronDown, ChevronUp, FileText } from 'lucide-react';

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Overall Mission Progress Dashboard Header */}
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <Badge variant="cyan">SINGULAR MISSION ROADMAP</Badge>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
              {mission.missionTitle}
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              {mission.missionDescription}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Button variant="secondary" size="sm" onClick={onRestartNewGoal} icon={<RotateCcw size={14} />}>
              Create New Goal
            </Button>
            <Button variant="primary" size="sm" onClick={onFinishMission} icon={<Award size={14} />}>
              Finish & Save Progress
            </Button>
          </div>
        </div>

        {/* Deterministic Progress Bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Progress value={progressPercentage} label="Overall Mission Completion" />

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            <span>Tasks Completed: {completedTasksCount} / {totalTasksCount}</span>
            <span>Milestones Unlocked: {completedMilestonesCount} / {totalMilestonesCount}</span>
            <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{progressPercentage}% Complete</span>
          </div>
        </div>
      </GlassCard>

      {/* Milestones & Tasks Checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          Mission Milestones & Task Trajectory
        </h3>

        {mission.milestones.map((milestone) => {
          const msCompletedTasks = milestone.tasks.filter((t) => t.isCompleted).length;
          const isMilestoneDone = msCompletedTasks === milestone.tasks.length && milestone.tasks.length > 0;

          return (
            <GlassCard
              key={milestone.id}
              style={{
                borderColor: isMilestoneDone ? 'rgba(16, 185, 129, 0.4)' : 'var(--border-subtle)',
              }}
            >
              {/* Milestone Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: isMilestoneDone ? 'rgba(16, 185, 129, 0.2)' : 'rgba(56, 189, 248, 0.15)',
                      color: isMilestoneDone ? 'var(--accent-emerald)' : 'var(--accent-cyan)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.8125rem',
                      fontWeight: 700,
                    }}
                  >
                    {milestone.order}
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {milestone.title}
                    </h4>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      {milestone.description}
                    </p>
                  </div>
                </div>

                <Badge variant={isMilestoneDone ? 'emerald' : 'cyan'}>
                  {msCompletedTasks} / {milestone.tasks.length} Tasks Done
                </Badge>
              </div>

              {/* Tasks Checklist */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                {milestone.tasks.map((task) => {
                  const isActive = activeTaskId === task.id;

                  return (
                    <div
                      key={task.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                        background: isActive ? 'rgba(56, 189, 248, 0.08)' : 'var(--bg-tertiary)',
                        border: '1px solid',
                        borderColor: isActive ? 'var(--accent-cyan)' : 'var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        transition: 'all var(--transition-fast)',
                      }}
                    >
                      <div
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, cursor: 'pointer' }}
                        onClick={() => onSelectTask(task.id)}
                      >
                        <input
                          type="checkbox"
                          checked={task.isCompleted}
                          onChange={() => onToggleTaskComplete(task.id)}
                          style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--accent-cyan)' }}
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
                            {task.completionCriteria}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: '12px' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{task.estimatedEffort}</span>
                        <Button
                          variant={isActive ? 'primary' : 'secondary'}
                          size="sm"
                          onClick={() => onSelectTask(task.id)}
                        >
                          {isActive ? 'Active Task' : 'Focus Task'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Milestone Reflection Note Input (Client-Side Only) */}
              <div style={{ paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  <FileText size={12} />
                  <span>Milestone Reflection Notes (Optional)</span>
                </div>
                <input
                  type="text"
                  placeholder="Record your takeaways or key learnings for this milestone..."
                  value={milestone.reflection || ''}
                  onChange={(e) => onUpdateReflection(milestone.id, e.target.value)}
                  style={{
                    width: '100%',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '8px 12px',
                    color: 'var(--text-secondary)',
                    fontSize: '0.8125rem',
                    outline: 'none',
                  }}
                />
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};
