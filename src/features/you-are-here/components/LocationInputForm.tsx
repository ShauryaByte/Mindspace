import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Input } from '@/components/shared/Input';
import { Button } from '@/components/shared/Button';
import { MapPin, Navigation, Search } from 'lucide-react';

export interface LocationInputFormProps {
  initialCity: string;
  onSubmitCity: (city: string) => void;
  onUseApproximateLocation: () => void;
  isLoading: boolean;
}

const SAMPLE_CITIES = [
  'Tokyo, Japan',
  'London, United Kingdom',
  'New York, USA',
  'Sydney, Australia',
];

export const LocationInputForm: React.FC<LocationInputFormProps> = ({
  initialCity,
  onSubmitCity,
  onUseApproximateLocation,
  isLoading,
}) => {
  const [cityInput, setCityInput] = useState(initialCity);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = cityInput.trim();
    if (!clean) {
      setError('Please enter a city or country to explore.');
      return;
    }
    setError(null);
    onSubmitCity(clean);
  };

  const handleSelectSample = (sampleCity: string) => {
    setCityInput(sampleCity);
    setError(null);
    onSubmitCity(sampleCity);
  };

  return (
    <GlassCard style={{ marginBottom: '28px' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              SPATIAL LOCATION CONTEXT
            </span>

            {/* Explicit Browser Geolocation Request Button */}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isLoading}
              onClick={onUseApproximateLocation}
              icon={<Navigation size={14} />}
            >
              Use My Approximate Location
            </Button>
          </div>

          <Input
            label="MANUAL LOCATION INPUT (CITY / COUNTRY)"
            placeholder="e.g. Tokyo, Japan, or London, UK..."
            value={cityInput}
            onChange={(e) => {
              setCityInput(e.target.value);
              if (error) setError(null);
            }}
            error={error || undefined}
            disabled={isLoading}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', flex: 1 }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>CITIES:</span>
              {SAMPLE_CITIES.map((sample, idx) => (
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
              size="lg"
              disabled={isLoading || !cityInput.trim()}
              icon={<Search size={18} />}
            >
              {isLoading ? 'Updating Location Context...' : 'EXPLORE THIS LOCATION'}
            </Button>
          </div>
        </div>
      </form>
    </GlassCard>
  );
};
