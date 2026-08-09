import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Input } from '@/components/shared/Input';
import { Button } from '@/components/shared/Button';
import { Sparkles, Search } from 'lucide-react';
import { ComplexityLevel } from '../types';

export interface TopicInputFormProps {
  currentTopic: string;
  selectedLevel: ComplexityLevel;
  onSubmitExplanation: (topic: string, level: ComplexityLevel) => void;
  isLoading: boolean;
}

const SAMPLE_TOPICS = [
  'DNS (Domain Name System)',
  'Black Holes & Event Horizons',
  'Inflation & Money Supply',
  'Next-Gen Firewalls',
  'HTTPS & TLS Encryption',
  'Quantum Entanglement',
];

export const TopicInputForm: React.FC<TopicInputFormProps> = ({
  currentTopic,
  selectedLevel,
  onSubmitExplanation,
  isLoading,
}) => {
  const [topicInput, setTopicInput] = useState(currentTopic);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = topicInput.trim();

    if (!clean) {
      setError('Please enter a concept, topic, or question to explain.');
      return;
    }

    if (clean.length > 150) {
      setError('Topic description is too long (max 150 characters).');
      return;
    }

    setError(null);
    onSubmitExplanation(clean, selectedLevel);
  };

  const handleSelectSample = (sample: string) => {
    setTopicInput(sample);
    setError(null);
    onSubmitExplanation(sample, selectedLevel);
  };

  return (
    <GlassCard style={{ marginBottom: '24px' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="TOPIC OR QUESTION TO EXPLAIN"
            placeholder="e.g. What is DNS? or How does a CPU work?"
            value={topicInput}
            onChange={(e) => {
              setTopicInput(e.target.value);
              if (error) setError(null);
            }}
            error={error || undefined}
            disabled={isLoading}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>SAMPLES:</span>
              {SAMPLE_TOPICS.map((sample, idx) => (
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
                  {sample}
                </button>
              ))}
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={isLoading || !topicInput.trim()}
              icon={<Sparkles size={16} />}
            >
              {isLoading ? 'Generating Explanation...' : `EXPLAIN AT THIS LEVEL (${selectedLevel})`}
            </Button>
          </div>
        </div>
      </form>
    </GlassCard>
  );
};
