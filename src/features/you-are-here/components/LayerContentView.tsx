import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { LocationInfo, WeatherInfo } from '../types';
import { Clock, MapPin, Cloud, Landmark, Globe, User, Sparkles, Sun, Moon, Wind, Droplets, Compass } from 'lucide-react';

export interface LayerContentViewProps {
  activeLayerIndex: number;
  location: LocationInfo;
  weather?: WeatherInfo;
  userGoal: string;
  onUpdateUserGoal: (goal: string) => void;
  onRequestAiSynthesis?: () => void;
  isLoadingAi?: boolean;
}

export const LayerContentView: React.FC<LayerContentViewProps> = ({
  activeLayerIndex,
  location,
  weather,
  userGoal,
  onUpdateUserGoal,
  onRequestAiSynthesis,
  isLoadingAi = false,
}) => {
  // Live clock state for LAYER 01 (NOW)
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // LAYER 01: NOW
  if (activeLayerIndex === 0) {
    const formattedTime = time ? time.toLocaleTimeString() : '--:--:--';
    const formattedDate = time ? time.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '...';
    const tz = location.timezone || 'UTC';

    return (
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <Badge variant="cyan">LAYER 01 — NOW (TEMPORAL CONTEXT)</Badge>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Source: Browser Local Temporal Clock</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
          <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace', letterSpacing: '-0.02em' }}>
            {formattedTime}
          </span>
          <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>
            {formattedDate}
          </span>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            Timezone: {tz}
          </span>
        </div>

        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          You exist in the present moment of the 21st century. Every second marks an irreversible forward vector in local temporal continuum.
        </p>
      </GlassCard>
    );
  }

  // LAYER 02: HERE
  if (activeLayerIndex === 1) {
    return (
      <GlassCard style={{ borderLeft: '4px solid var(--accent-emerald)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <Badge variant="emerald">LAYER 02 — HERE (GEOGRAPHIC CONTEXT)</Badge>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Source: OpenStreetMap Nominatim Database</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
          <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>CITY / SETTLEMENT</span>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>{location.city}</div>
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>REGION / COUNTRY</span>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>{location.country}</div>
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>APPROX. COORDINATES</span>
            <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--accent-emerald)', marginTop: '4px' }}>
              {location.latitudeApprox}° N, {location.longitudeApprox}° E
            </div>
          </div>
        </div>

        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {location.isApproximateGeo
            ? 'Based on your explicitly authorized approximate browser location.'
            : `Based on your supplied location search for '${location.displayName}'.`}
        </p>
      </GlassCard>
    );
  }

  // LAYER 03: AROUND YOU
  if (activeLayerIndex === 2) {
    return (
      <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <Badge variant="cyan">LAYER 03 — AROUND YOU (ENVIRONMENTAL WEATHER)</Badge>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Source: Open-Meteo Public Weather API</span>
        </div>

        {weather ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
              <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>TEMPERATURE</span>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-cyan)', marginTop: '4px' }}>
                  {weather.temperatureC}°C ({weather.temperatureF}°F)
                </div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{weather.weatherCondition}</div>
              </div>

              <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>HUMIDITY & WIND</span>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Droplets size={16} style={{ color: 'var(--accent-cyan)' }} />
                  <span>Humidity: {weather.humidityPercentage}%</span>
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Wind size={16} style={{ color: 'var(--accent-cyan)' }} />
                  <span>Wind: {weather.windSpeedKmh} km/h</span>
                </div>
              </div>

              <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>SOLAR CYCLE</span>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sun size={16} style={{ color: 'var(--accent-amber)' }} />
                  <span>Sunrise: {weather.sunriseTime}</span>
                </div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Moon size={16} style={{ color: 'var(--accent-violet)' }} />
                  <span>Sunset: {weather.sunsetTime}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>CURRENT DATA UNAVAILABLE</div>
        )}
      </GlassCard>
    );
  }

  // LAYER 04: THIS PLACE
  if (activeLayerIndex === 3) {
    return (
      <GlassCard style={{ borderLeft: '4px solid var(--accent-amber)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <Badge variant="amber">LAYER 04 — THIS PLACE (GEOGRAPHIC SETTING)</Badge>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Source: OpenStreetMap Geographic Taxonomy</span>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
          Geographic & Historical Setting: {location.city}, {location.country}
        </h3>

        <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '16px' }}>
          {location.city} is a major human population center situated in {location.country}. Like all urban nodes, its current layout represents centuries of structural development, transport infrastructure, and community habitation.
        </p>

        <div style={{ background: 'var(--bg-tertiary)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
          • Coordinates anchor: ~{location.latitudeApprox}°, ~{location.longitudeApprox}°<br />
          • Positioned within standard global time allocation bounds ({location.timezone}).
        </div>
      </GlassCard>
    );
  }

  // LAYER 05: THIS WORLD
  if (activeLayerIndex === 4) {
    return (
      <GlassCard style={{ borderLeft: '4px solid var(--accent-violet)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <Badge variant="violet">LAYER 05 — THIS WORLD (PLANETARY CONTEXT)</Badge>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Source: Planetary & Epoch Taxonomy</span>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
          The Information Age & Planetary Scale
        </h3>

        <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '16px' }}>
          Zooming out to planetary scale: Earth is an oblate spheroid revolving around a G-type main-sequence star at ~30 km/s. You inhabit a global society connected by undersea fiber-optic cables and orbital satellite meshes.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          <div style={{ background: 'var(--bg-tertiary)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', fontSize: '0.8125rem' }}>
            <span style={{ color: 'var(--accent-violet)', fontWeight: 700 }}>GEOLOGICAL EPOCH:</span> Holocene / Anthropocene
          </div>
          <div style={{ background: 'var(--bg-tertiary)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', fontSize: '0.8125rem' }}>
            <span style={{ color: 'var(--accent-violet)', fontWeight: 700 }}>TECHNOLOGICAL ERA:</span> Digital / AI Acceleration
          </div>
        </div>
      </GlassCard>
    );
  }

  // LAYER 06: YOUR CONTEXT
  return (
    <GlassCard style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
        <Badge variant="cyan">LAYER 06 — YOUR CONTEXT (USER GOAL & FOCUS)</Badge>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Explicitly User-Supplied Local Context Only</span>
      </div>

      <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
        Current Personal Mission / Focus
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="e.g. Become a SOC Analyst, Learn Python programming, Build a project..."
          value={userGoal}
          onChange={(e) => onUpdateUserGoal(e.target.value)}
          style={{
            width: '100%',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)',
            padding: '10px 14px',
            color: 'var(--text-primary)',
            fontSize: '0.875rem',
            outline: 'none',
          }}
        />
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Your focus remains private and is stored strictly within your browser session state.
        </span>
      </div>

      {onRequestAiSynthesis && (
        <Button
          variant="primary"
          size="md"
          disabled={isLoadingAi}
          onClick={onRequestAiSynthesis}
          icon={<Sparkles size={16} />}
        >
          {isLoadingAi ? 'Synthesizing Context...' : 'EXPLAIN THIS CONTEXT WITH AI'}
        </Button>
      )}
    </GlassCard>
  );
};
