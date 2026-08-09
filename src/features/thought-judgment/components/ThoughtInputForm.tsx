import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { Brain, Sparkles } from 'lucide-react';

export interface ThoughtInputFormProps {
  currentThought: string;
  currentContext?: string;
  onSubmitAnalysis: (thought: string, context?: string) => void;
  isLoading: boolean;
}

const SAMPLE_CLAIMS = [
  {
    thought: 'Remote work makes people less productive than in-office work.',
    context: 'Considering company-wide policy decisions for tech organizations.',
  },
  {
    thought: 'Learning programming is harder than learning computer networking.',
    context: 'Evaluating career transition pathways for tech students.',
  },
  {
    thought: 'Social media platforms cause substantial net harm to teenagers.',
    context: 'Discussing public health policy and digital age restrictions.',
  },
  {
    thought: 'Every professional should learn fundamental cybersecurity hygiene.',
    context: 'Evaluating corporate security awareness training requirements.',
  },
];

export const ThoughtInputForm: React.FC<ThoughtInputFormProps> = ({
  currentThought,
  currentContext = '',
  onSubmitAnalysis,
  isLoading,
}) => {
  const [thoughtInput, setThoughtInput] = useState(currentThought);
  const [contextInput, setContextInput] = useState(currentContext);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanThought = thoughtInput.trim();

    if (!cleanThought) {
      setError('Please enter a claim, opinion, or thought to analyze.');
      return;
    }

    if (cleanThought.length > 500) {
      setError('Claim description is too long (max 500 characters).');
      return;
    }

    setError(null);
    onSubmitAnalysis(cleanThought, contextInput.trim() || undefined);
  };

  const handleSelectSample = (sample: { thought: string; context: string }) => {
    setThoughtInput(sample.thought);
    setContextInput(sample.context);
    setError(null);
    onSubmitAnalysis(sample.thought, sample.context);
  };

  return (
    <GlassCard style={{ marginBottom: '28px' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Thought / Claim Textarea */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
              THOUGHT / CLAIM TO ANALYZE (REQUIRED)
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Remote work makes people less productive, or Learning programming is harder than networking..."
              value={thoughtInput}
              onChange={(e) => {
                setThoughtInput(e.target.value);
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
              OPTIONAL CONTEXT (SITUATION OR BACKGROUND)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Considering corporate policy decisions for engineering teams..."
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
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>SAMPLE CLAIMS:</span>
              {SAMPLE_CLAIMS.map((sample, idx) => (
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
                  {sample.thought.length > 45 ? `${sample.thought.slice(0, 45)}...` : sample.thought}
                </button>
              ))}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading || !thoughtInput.trim()}
              icon={<Brain size={18} />}
            >
              {isLoading ? 'Analyzing Reasoning...' : 'ANALYZE REASONING'}
            </Button>
          </div>
        </div>
      </form>
    </GlassCard>
  );
};
