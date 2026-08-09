import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Input } from '@/components/shared/Input';
import { Button } from '@/components/shared/Button';
import { Target, Sparkles } from 'lucide-react';

export interface GoalInputFormProps {
  initialGoal: string;
  initialWhy?: string;
  initialTimeframe?: string;
  initialConstraints?: string;
  onSubmitGoal: (goal: string, why?: string, timeframe?: string, constraints?: string) => void;
  isLoading: boolean;
}

const SAMPLE_GOALS = [
  {
    goal: 'Get my first SOC Analyst cybersecurity job',
    why: 'Transition into practical cybersecurity defense operations.',
    timeframe: '6 months',
    constraints: 'Free resources & hands-on labs preferred.',
  },
  {
    goal: 'Learn Python programming for automation & data analysis',
    why: 'Automate repetitive workflows and build personal tools.',
    timeframe: '3 months',
    constraints: '1 hour daily study constraint.',
  },
  {
    goal: 'Build and deploy a full-stack portfolio website',
    why: 'Demonstrate technical execution capabilities to employers.',
    timeframe: '1 month',
    constraints: 'Must run on free hosting tier.',
  },
  {
    goal: 'Run a 10K race without stopping',
    why: 'Improve endurance, cardiovascular health, and discipline.',
    timeframe: '12 weeks',
    constraints: '3 running sessions per week.',
  },
];

export const GoalInputForm: React.FC<GoalInputFormProps> = ({
  initialGoal,
  initialWhy = '',
  initialTimeframe = '',
  initialConstraints = '',
  onSubmitGoal,
  isLoading,
}) => {
  const [goalInput, setGoalInput] = useState(initialGoal);
  const [whyInput, setWhyInput] = useState(initialWhy);
  const [timeframeInput, setTimeframeInput] = useState(initialTimeframe);
  const [constraintsInput, setConstraintsInput] = useState(initialConstraints);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanGoal = goalInput.trim();

    if (!cleanGoal) {
      setError('Please enter a goal or objective to build a mission roadmap.');
      return;
    }

    if (cleanGoal.length > 200) {
      setError('Goal title is too long (max 200 characters).');
      return;
    }

    setError(null);
    onSubmitGoal(
      cleanGoal,
      whyInput.trim() || undefined,
      timeframeInput.trim() || undefined,
      constraintsInput.trim() || undefined
    );
  };

  const handleSelectSample = (sample: typeof SAMPLE_GOALS[0]) => {
    setGoalInput(sample.goal);
    setWhyInput(sample.why);
    setTimeframeInput(sample.timeframe);
    setConstraintsInput(sample.constraints);
    setError(null);
    onSubmitGoal(sample.goal, sample.why, sample.timeframe, sample.constraints);
  };

  return (
    <GlassCard style={{ marginBottom: '28px' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Primary Goal Field */}
          <Input
            label="YOUR SINGULAR GOAL / OBJECTIVE (REQUIRED)"
            placeholder="e.g. Get my first SOC Analyst job, or Build a portfolio website..."
            value={goalInput}
            onChange={(e) => {
              setGoalInput(e.target.value);
              if (error) setError(null);
            }}
            error={error || undefined}
            disabled={isLoading}
          />

          {/* Optional Context Fields Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <Input
              label="WHY THIS MATTERS (OPTIONAL)"
              placeholder="e.g. Career transition to defense operations..."
              value={whyInput}
              onChange={(e) => setWhyInput(e.target.value)}
              disabled={isLoading}
            />

            <Input
              label="TARGET TIMEFRAME (OPTIONAL)"
              placeholder="e.g. 6 months, 12 weeks, 30 days..."
              value={timeframeInput}
              onChange={(e) => setTimeframeInput(e.target.value)}
              disabled={isLoading}
            />

            <Input
              label="CONSTRAINTS / PREFERENCES (OPTIONAL)"
              placeholder="e.g. 1 hour daily, free resources only..."
              value={constraintsInput}
              onChange={(e) => setConstraintsInput(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {/* Sample Chips & Submit Action */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', flex: 1 }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>SAMPLE GOALS:</span>
              {SAMPLE_GOALS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSelectSample(sample)}
                  style={{
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-pill)',
                    padding: '4px 10px',
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    transition: 'all var(--transition-fast)',
                    textAlign: 'left',
                  }}
                >
                  {sample.goal}
                </button>
              ))}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading || !goalInput.trim()}
              icon={<Target size={18} />}
            >
              {isLoading ? 'Building Structured Mission...' : 'BUILD MY MISSION'}
            </Button>
          </div>
        </div>
      </form>
    </GlassCard>
  );
};
