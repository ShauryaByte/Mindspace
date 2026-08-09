import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { GitCompare, Sparkles } from 'lucide-react';

export interface ThoughtMatchingInputFormProps {
  initialThoughtA: string;
  initialContextA?: string;
  initialThoughtB: string;
  initialContextB?: string;
  onSubmitComparison: (thoughtA: string, contextA?: string, thoughtB?: string, contextB?: string) => void;
  isLoading: boolean;
}

const SAMPLE_COMPARISON_PAIRS = [
  {
    label: 'Remote Work Autonomy vs Office Supervision',
    thoughtA: 'Remote work improves employee productivity because individuals can control their environment and deep focus blocks.',
    contextA: 'Focusing on individual contributor software engineering roles.',
    thoughtB: 'Remote work reduces overall productivity because employees lack physical accountability and spontaneous collaboration.',
    contextB: 'Focusing on team-wide creative and administrative alignment.',
  },
  {
    label: 'Learning Programming vs Learning Networking',
    thoughtA: 'Learning software programming is harder than learning networking because it requires building complex state abstractions.',
    contextA: 'Considering computer science fundamentals.',
    thoughtB: 'Learning computer networking is harder than programming because it requires understanding distributed physical protocols.',
    contextB: 'Considering enterprise IT infrastructure management.',
  },
  {
    label: 'Social Media Connectivity vs Teen Mental Health',
    thoughtA: 'Social media platforms provide invaluable digital communities and identity support for modern teenagers.',
    contextA: 'Considering online peer support groups.',
    thoughtB: 'Social media platforms cause net psychological harm to teenagers through social comparison and algorithmic addiction.',
    contextB: 'Considering youth public health outcomes.',
  },
];

export const ThoughtMatchingInputForm: React.FC<ThoughtMatchingInputFormProps> = ({
  initialThoughtA,
  initialContextA = '',
  initialThoughtB,
  initialContextB = '',
  onSubmitComparison,
  isLoading,
}) => {
  const [thoughtA, setThoughtA] = useState(initialThoughtA);
  const [contextA, setContextA] = useState(initialContextA);
  const [thoughtB, setThoughtB] = useState(initialThoughtB);
  const [contextB, setContextB] = useState(initialContextB);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanA = thoughtA.trim();
    const cleanB = thoughtB.trim();

    if (!cleanA || !cleanB) {
      setError('Please enter both Thought A and Thought B to compare.');
      return;
    }

    if (cleanA === cleanB) {
      setError('Thought A and Thought B are identical. Please enter two different claims.');
      return;
    }

    setError(null);
    onSubmitComparison(cleanA, contextA.trim() || undefined, cleanB, contextB.trim() || undefined);
  };

  const handleSelectSample = (sample: typeof SAMPLE_COMPARISON_PAIRS[0]) => {
    setThoughtA(sample.thoughtA);
    setContextA(sample.contextA);
    setThoughtB(sample.thoughtB);
    setContextB(sample.contextB);
    setError(null);
    onSubmitComparison(sample.thoughtA, sample.contextA, sample.thoughtB, sample.contextB);
  };

  return (
    <GlassCard style={{ marginBottom: '28px' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            {/* THOUGHT A COLUMN */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>
                THOUGHT / CLAIM A (REQUIRED)
              </span>
              <textarea
                rows={3}
                placeholder="Enter first claim or argument..."
                value={thoughtA}
                onChange={(e) => {
                  setThoughtA(e.target.value);
                  if (error) setError(null);
                }}
                disabled={isLoading}
                style={{
                  width: '100%',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 12px',
                  color: 'var(--text-primary)',
                  fontSize: '0.875rem',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  outline: 'none',
                }}
              />
              <textarea
                rows={2}
                placeholder="Optional Context A..."
                value={contextA}
                onChange={(e) => setContextA(e.target.value)}
                disabled={isLoading}
                style={{
                  width: '100%',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 12px',
                  color: 'var(--text-secondary)',
                  fontSize: '0.8125rem',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  outline: 'none',
                }}
              />
            </div>

            {/* THOUGHT B COLUMN */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-violet)', textTransform: 'uppercase' }}>
                THOUGHT / CLAIM B (REQUIRED)
              </span>
              <textarea
                rows={3}
                placeholder="Enter second claim or argument..."
                value={thoughtB}
                onChange={(e) => {
                  setThoughtB(e.target.value);
                  if (error) setError(null);
                }}
                disabled={isLoading}
                style={{
                  width: '100%',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 12px',
                  color: 'var(--text-primary)',
                  fontSize: '0.875rem',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  outline: 'none',
                }}
              />
              <textarea
                rows={2}
                placeholder="Optional Context B..."
                value={contextB}
                onChange={(e) => setContextB(e.target.value)}
                disabled={isLoading}
                style={{
                  width: '100%',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 12px',
                  color: 'var(--text-secondary)',
                  fontSize: '0.8125rem',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          {error && <span style={{ fontSize: '0.8125rem', color: 'var(--accent-red)' }}>{error}</span>}

          {/* Sample Chips & Submit Action */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', flex: 1 }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>SAMPLE PAIRS:</span>
              {SAMPLE_COMPARISON_PAIRS.map((sample, idx) => (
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
                  }}
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading || !thoughtA.trim() || !thoughtB.trim()}
              icon={<GitCompare size={18} />}
            >
              {isLoading ? 'Comparing Ideas...' : 'COMPARE THOUGHTS'}
            </Button>
          </div>
        </div>
      </form>
    </GlassCard>
  );
};
