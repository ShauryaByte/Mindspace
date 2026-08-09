import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { GitBranch, Sparkles } from 'lucide-react';

export interface ScenarioInputFormProps {
  currentScenario: string;
  currentContext?: string;
  onSubmitScenario: (scenario: string, context?: string) => void;
  isLoading: boolean;
}

const SAMPLE_SCENARIOS = [
  {
    scenario: 'What if internet access disappeared globally tomorrow?',
    context: 'Assume power grids and local networks remain functional.',
  },
  {
    scenario: 'What if humans never needed to sleep?',
    context: 'Considering biological, economic, and social structure impacts.',
  },
  {
    scenario: 'What if gravity on Earth were half as strong?',
    context: 'Considering atmospheric, architectural, and biological adaptations.',
  },
  {
    scenario: 'What if I studied cybersecurity for 2 hours every day for a year?',
    context: 'Personal skill building and career progression hypothetical.',
  },
];

export const ScenarioInputForm: React.FC<ScenarioInputFormProps> = ({
  currentScenario,
  currentContext = '',
  onSubmitScenario,
  isLoading,
}) => {
  const [scenarioInput, setScenarioInput] = useState(currentScenario);
  const [contextInput, setContextInput] = useState(currentContext);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanScenario = scenarioInput.trim();

    if (!cleanScenario) {
      setError('Please enter a hypothetical scenario to explore.');
      return;
    }

    if (cleanScenario.length > 300) {
      setError('Scenario statement is too long (max 300 characters).');
      return;
    }

    setError(null);
    onSubmitScenario(cleanScenario, contextInput.trim() || undefined);
  };

  const handleSelectSample = (sample: { scenario: string; context: string }) => {
    setScenarioInput(sample.scenario);
    setContextInput(sample.context);
    setError(null);
    onSubmitScenario(sample.scenario, sample.context);
  };

  return (
    <GlassCard style={{ marginBottom: '28px' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Scenario Textarea */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
              WHAT IF... (HYPOTHETICAL STATEMENT)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. What if internet access disappeared globally tomorrow? or What if gravity were half as strong?"
              value={scenarioInput}
              onChange={(e) => {
                setScenarioInput(e.target.value);
                if (error) setError(null);
              }}
              disabled={isLoading}
              style={{
                width: '100%',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 14px',
                color: 'var(--text-primary)',
                fontSize: '0.9375rem',
                fontFamily: 'inherit',
                resize: 'vertical',
                outline: 'none',
              }}
            />
            {error && <span style={{ fontSize: '0.8125rem', color: 'var(--accent-red)' }}>{error}</span>}
          </div>

          {/* Optional Context Textarea */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
              STARTING CONDITIONS / CONTEXT (OPTIONAL)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Assume electricity grids remain functional..."
              value={contextInput}
              onChange={(e) => setContextInput(e.target.value)}
              disabled={isLoading}
              style={{
                width: '100%',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '10px 14px',
                color: 'var(--text-secondary)',
                fontSize: '0.875rem',
                fontFamily: 'inherit',
                resize: 'vertical',
                outline: 'none',
              }}
            />
          </div>

          {/* Sample Chips & Submit Action */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', flex: 1 }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>SAMPLES:</span>
              {SAMPLE_SCENARIOS.map((sample, idx) => (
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
                  {sample.scenario.length > 40 ? `${sample.scenario.slice(0, 40)}...` : sample.scenario}
                </button>
              ))}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading || !scenarioInput.trim()}
              icon={<GitBranch size={18} />}
            >
              {isLoading ? 'Simulating Consequences...' : 'EXPLORE SCENARIO'}
            </Button>
          </div>
        </div>
      </form>
    </GlassCard>
  );
};
