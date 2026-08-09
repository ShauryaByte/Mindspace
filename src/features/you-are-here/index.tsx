'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ExperienceContract } from '@/types/framework';
import { LocationInfo, WeatherInfo, ContextSynthesisData, YouAreHereRestoreInput } from './types';
import { locationService } from './services/locationService';
import { LocationInputForm } from './components/LocationInputForm';
import { LayerNavView } from './components/LayerNavView';
import { LayerContentView } from './components/LayerContentView';
import { aiService } from '@/services/ai/aiService';
import { historyService } from '@/services/history/historyService';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';
import { LoadingState, ErrorState } from '@/components/shared/StateDisplays';
import { GlassCard } from '@/components/shared/Card';
import { Sparkles } from 'lucide-react';

export interface YouAreHereViewProps {
  experience: ExperienceContract;
  sessionId?: string | null;
}

export const YouAreHereView: React.FC<YouAreHereViewProps> = ({ experience, sessionId }) => {
  const [cityInput, setCityInput] = useState<string>('Tokyo, Japan');
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [weather, setWeather] = useState<WeatherInfo | undefined>(undefined);
  const [activeLayerIndex, setActiveLayerIndex] = useState<number>(0);
  const [userGoal, setUserGoal] = useState<string>('');
  const [aiSynthesis, setAiSynthesis] = useState<ContextSynthesisData | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const aiRequestIdRef = useRef<number>(0);
  const [restoreCompleted, setRestoreCompleted] = useState<boolean>(false);

  const executeLocationLookup = useCallback(
    async (targetCity: string) => {
      const clean = targetCity.trim();
      if (!clean) return;

      setIsLoading(true);
      setError(null);
      setAiSynthesis(null); // Clear previous synthesis on location change

      try {
        const loc = await locationService.fetchLocationByCity(clean);
        setLocation(loc);

        const w = await locationService.fetchWeather(loc.latitudeApprox, loc.longitudeApprox);
        setWeather(w);
        setIsLoading(false);

        // Record History Entry via shared HistoryService
        historyService.recordHistoryEntry({
          userId: 'usr_dev_01',
          experienceId: experience.id,
          experienceTitle: experience.title,
          action: `Explored world context for '${loc.displayName}'`,
        });
      } catch (err: unknown) {
        setIsLoading(false);
        const msg = err instanceof Error ? err.message : 'Failed to fetch location context.';
        setError(msg);
      }
    },
    [experience.id, experience.title]
  );

  // Initial load, or restore a previously generated synthesis session from
  // history (NO Gemini request, NO live location fetch).
  useEffect(() => {
    if (sessionId) {
      const entry = historyService.getEntryById(sessionId);
      if (!entry?.session) {
        setError('This history session could not be restored. The stored analysis is no longer available in your browser history.');
        return;
      }

      const input = entry.session.input as unknown as YouAreHereRestoreInput;
      const synthesis = entry.session.result as unknown as ContextSynthesisData;

      if (!input.location || typeof synthesis?.synthesisTitle !== 'string') {
        setError('This history session could not be restored because the stored analysis data is invalid.');
        return;
      }

      setCityInput(input.location.displayName || input.city);
      setLocation(input.location);
      setWeather(input.weather || undefined);
      setUserGoal(input.userGoal || '');
      setAiSynthesis(synthesis);
      setRestoreCompleted(true);
      return;
    }

    executeLocationLookup('Tokyo, Japan');
  }, [sessionId, executeLocationLookup]);

  // Explicit Browser Geolocation Request
  const handleUseApproximateLocation = () => {
    if (!navigator.geolocation) {
      setError('Browser geolocation is not supported on this device. Please use manual city search.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAiSynthesis(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const loc = await locationService.fetchLocationByCoords(lat, lon);
          setLocation(loc);

          const w = await locationService.fetchWeather(loc.latitudeApprox, loc.longitudeApprox);
          setWeather(w);
          setIsLoading(false);

          historyService.recordHistoryEntry({
            userId: 'usr_dev_01',
            experienceId: experience.id,
            experienceTitle: experience.title,
            action: `Explored world context for approximate location '${loc.displayName}'`,
          });
        } catch {
          setIsLoading(false);
          setError('Failed to resolve approximate coordinates. Using manual search.');
        }
      },
      (geoErr) => {
        setIsLoading(false);
        setError(`Geolocation request denied or unavailable (${geoErr.message}). Using manual search.`);
      },
      { timeout: 8000 }
    );
  };

  // Optional AI Synthesis Request
  const handleRequestAiSynthesis = async () => {
    if (!location) return;

    const currentRequestId = ++aiRequestIdRef.current;

    // Clear previous AI synthesis and activate loading
    setAiSynthesis(null);
    setIsLoadingAi(true);

    const response = await aiService.executeStructuredTask(
      {
        featureId: 'you-are-here',
        promptId: 'you_are_here_synthesis',
        params: {
          city: location.city,
          country: location.country,
          weatherCondition: weather?.weatherCondition,
          userGoal: userGoal.trim() || undefined,
        },
      },
      (data: any) => data as ContextSynthesisData
    );

    if (currentRequestId !== aiRequestIdRef.current) return;

    setIsLoadingAi(false);

    if (response.success && response.data) {
      setAiSynthesis(response.data);

      // Record restorable history entry for the completed AI synthesis
      historyService.recordHistoryEntry({
        userId: 'usr_dev_01',
        experienceId: experience.id,
        experienceTitle: experience.title,
        action: `Generated AI context synthesis for '${location.city}, ${location.country}'`,
        session: {
          input: {
            city: location.city,
            country: location.country,
            userGoal: userGoal.trim(),
            location,
            weather: weather || null,
          },
          result: response.data as unknown as Record<string, unknown>,
        },
      });
    } else {
      setAiSynthesis(null);
    }
  };

  return (
    <ExperienceContainer>
      <ExperienceHeader experience={experience} />

      {/* Location Input Form */}
      <LocationInputForm
        key={sessionId && restoreCompleted ? sessionId : 'fresh'}
        initialCity={cityInput}
        onSubmitCity={(city) => {
          setCityInput(city);
          executeLocationLookup(city);
        }}
        onUseApproximateLocation={handleUseApproximateLocation}
        isLoading={isLoading}
      />

      {/* Loading State */}
      {isLoading && (
        <LoadingState message="Fetching spatial location metadata and Open-Meteo environmental weather..." />
      )}

      {/* Error State */}
      {error && !isLoading && (
        <ErrorState
          title="Location Context Error"
          message={error}
          onRetry={() => executeLocationLookup(cityInput)}
        />
      )}

      {/* Layer Exploration Workspace */}
      {location && !isLoading && !error && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Spatial Layer Selector Bar */}
          <LayerNavView
            activeLayerIndex={activeLayerIndex}
            onSelectLayer={(idx) => setActiveLayerIndex(idx)}
          />

          {/* Active Layer Display Card */}
          <LayerContentView
            activeLayerIndex={activeLayerIndex}
            location={location}
            weather={weather}
            userGoal={userGoal}
            onUpdateUserGoal={(goal) => {
              setUserGoal(goal);
              setAiSynthesis(null); // Clear old synthesis if user modifies goal
            }}
            onRequestAiSynthesis={handleRequestAiSynthesis}
            isLoadingAi={isLoadingAi}
          />

          {/* Optional AI Synthesis Output */}
          {aiSynthesis && !isLoadingAi && (
            <GlassCard style={{ background: 'rgba(168, 85, 247, 0.05)', borderColor: 'var(--border-accent)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-violet)', textTransform: 'uppercase', marginBottom: '8px' }}>
                <Sparkles size={16} />
                <span>{aiSynthesis.synthesisTitle}</span>
              </div>
              <p style={{ fontSize: '0.9375rem', color: 'var(--text-primary)', lineHeight: 1.6, marginBottom: '12px' }}>
                {aiSynthesis.philosophicalPerspective}
              </p>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '12px' }}>
                {aiSynthesis.spatialScalePerspective}
              </p>
              <div style={{ background: 'var(--bg-tertiary)', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', fontSize: '0.8125rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
                "{aiSynthesis.keyReflection}"
              </div>
            </GlassCard>
          )}
        </div>
      )}
    </ExperienceContainer>
  );
};

export default YouAreHereView;
