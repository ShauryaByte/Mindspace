import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Input } from '@/components/shared/Input';
import { Button } from '@/components/shared/Button';
import { History, Sparkles } from 'lucide-react';

export interface DomainInputFormProps {
  initialUrl: string;
  onSubmitUrl: (url: string) => void;
  isLoading: boolean;
}

const SAMPLE_DOMAINS = [
  { label: 'wikipedia.org', url: 'wikipedia.org' },
  { label: 'google.com', url: 'google.com' },
  { label: 'apple.com', url: 'apple.com' },
  { label: 'reddit.com', url: 'reddit.com' },
];

export const DomainInputForm: React.FC<DomainInputFormProps> = ({
  initialUrl,
  onSubmitUrl,
  isLoading,
}) => {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = urlInput.trim();

    if (!clean) {
      setError('Please enter a website domain or URL to explore history.');
      return;
    }

    setError(null);
    onSubmitUrl(clean);
  };

  const handleSelectSample = (sampleUrl: string) => {
    setUrlInput(sampleUrl);
    setError(null);
    onSubmitUrl(sampleUrl);
  };

  return (
    <GlassCard style={{ marginBottom: '28px' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="ENTER WEBSITE DOMAIN OR URL"
            placeholder="e.g. wikipedia.org, google.com, or https://apple.com"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (error) setError(null);
            }}
            error={error || undefined}
            disabled={isLoading}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', flex: 1 }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>SAMPLE WEBSITES:</span>
              {SAMPLE_DOMAINS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSelectSample(sample.url)}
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
              disabled={isLoading || !urlInput.trim()}
              icon={<History size={18} />}
            >
              {isLoading ? 'Discovering History...' : 'EXPLORE HISTORY'}
            </Button>
          </div>
        </div>
      </form>
    </GlassCard>
  );
};
