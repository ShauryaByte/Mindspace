import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { MilestoneItem, TaskItem } from '../types';
import { CheckCircle2, Clock, Target, ArrowRight, ArrowLeft } from 'lucide-react';

export interface CurrentTaskViewProps {
  milestone: MilestoneItem;
  task: TaskItem;
  onToggleComplete: (taskId: string) => void;
  onNavigateNext: () => void;
  onNavigatePrev: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export const CurrentTaskView: React.FC<CurrentTaskViewProps> = ({
  milestone,
  task,
  onToggleComplete,
  onNavigateNext,
  onNavigatePrev,
  hasPrev,
  hasNext,
}) => {
  return (
    <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Badge variant="cyan">CURRENT ACTIVE TASK</Badge>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {milestone.title}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <Clock size={12} style={{ color: 'var(--accent-amber)' }} />
          <span>Est. Effort: {task.estimatedEffort}</span>
        </div>
      </div>

      <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
        {task.title}
      </h3>

      <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '20px' }}>
        {task.description}
      </p>

      {/* Explicit Completion Criteria Box */}
      <div
        style={{
          background: 'rgba(56, 189, 248, 0.06)',
          border: '1px solid var(--border-accent)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', marginBottom: '6px' }}>
          <Target size={16} />
          <span>Observable Completion Criteria</span>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
          {task.completionCriteria}
        </p>
      </div>

      {/* Control Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button
            variant="secondary"
            size="sm"
            onClick={onNavigatePrev}
            disabled={!hasPrev}
            icon={<ArrowLeft size={14} />}
          >
            Prev Task
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onNavigateNext}
            disabled={!hasNext}
          >
            <span>Next Task</span>
            <ArrowRight size={14} style={{ marginLeft: '4px' }} />
          </Button>
        </div>

        <Button
          variant={task.isCompleted ? 'secondary' : 'primary'}
          size="md"
          onClick={() => onToggleComplete(task.id)}
          icon={<CheckCircle2 size={16} />}
        >
          {task.isCompleted ? '✓ Completed (Click to Undo)' : 'Mark Task Complete'}
        </Button>
      </div>
    </GlassCard>
  );
};
