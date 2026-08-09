'use client';

import React, { useState, useCallback } from 'react';
import { ExperienceContract } from '@/types/framework';
import { SnapshotQueryResult, HistoricalSnapshot } from './types';
import { archiveService } from './services/archiveService';
import { DomainInputForm } from './components/DomainInputForm';
import { TimelineNavView } from './components/TimelineNavView';
import { SnapshotViewer } from './components/SnapshotViewer';
import { ComparisonView } from './components/ComparisonView';
import { historyService } from '@/services/history/historyService';
import { ExperienceContainer } from '@/components/framework/ExperienceContainer';
import { ExperienceHeader } from '@/components/framework/ExperienceHeader';
import { LoadingState, ErrorState, EmptyState } from '@/components/shared/StateDisplays';
import { GlassCard } from '@/components/shared/Card';

export interface WebsiteTimeMachineViewProps {
  experience: ExperienceContract;
}

export const WebsiteTimeMachineView: React.FC<WebsiteTimeMachineViewProps> = ({ experience }) => {
  const [urlInput, setUrlInput] = useState<string>('wikipedia.org');
  const [queryResult, setQueryResult] = useState<SnapshotQueryResult | null>(null);
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string>('');
  const [comparisonSnapshotId, setComparisonSnapshotId] = useState<string>('');
  const [isComparing, setIsComparing] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const executeHistoryFetch = useCallback(
    async (targetUrl: string) => {
      const clean = targetUrl.trim();
      if (!clean) return;

      setIsLoading(true);
      setError(null);
      setIsComparing(false);

      try {
        const result = await archiveService.fetchSnapshots(clean);
        setIsLoading(false);
        setQueryResult(result);

        if (result.snapshots.length > 0) {
          // Select earliest snapshot by default
          setSelectedSnapshotId(result.snapshots[0].id);

          // Select latest snapshot as comparison default if >1 snapshot exists
          if (result.snapshots.length > 1) {
            setComparisonSnapshotId(result.snapshots[result.snapshots.length - 1].id);
          } else {
            setComparisonSnapshotId('');
          }

          // Record History Entry via shared HistoryService
          historyService.recordHistoryEntry({
            userId: 'usr_dev_01',
            experienceId: experience.id,
            experienceTitle: experience.title,
            action: `Explored web history for '${result.domain}' (${result.totalSnapshotsDiscovered} snapshots found)`,
          });
        }
      } catch (err: unknown) {
        setIsLoading(false);
        const msg = err instanceof Error ? err.message : 'Failed to discover historical web snapshots.';
        setError(msg);
      }
    },
    [experience.id, experience.title]
  );

  const handleFormSubmit = (inputUrl: string) => {
    setUrlInput(inputUrl);
    executeHistoryFetch(inputUrl);
  };

  const selectedSnapshot = queryResult?.snapshots.find((s) => s.id === selectedSnapshotId);
  const comparisonSnapshot = queryResult?.snapshots.find((s) => s.id === comparisonSnapshotId);

  return (
    <ExperienceContainer>
      <ExperienceHeader experience={experience} />

      {/* Input Form for Domain/URL */}
      <DomainInputForm initialUrl={urlInput} onSubmitUrl={handleFormSubmit} isLoading={isLoading} />

      {/* Loading State */}
      {isLoading && (
        <LoadingState message="Discovering historical web snapshots via Wayback Machine Archive..." />
      )}

      {/* Error State */}
      {error && !isLoading && (
        <ErrorState
          title="Archive Discovery Error"
          message={error}
          onRetry={() => executeHistoryFetch(urlInput)}
        />
      )}

      {/* Empty State: No Snapshots Found */}
      {queryResult && queryResult.snapshots.length === 0 && !isLoading && !error && (
        <EmptyState
          title="No Historical Snapshots Found"
          message={`The public web archive has no recorded captures for '${queryResult.originalUrl}'. Try another domain like 'google.com' or 'wikipedia.org'.`}
        />
      )}

      {/* Historical Exploration Workspace */}
      {queryResult && queryResult.snapshots.length > 0 && !isLoading && !error && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Interactive Timeline Navigator */}
          <TimelineNavView
            snapshots={queryResult.snapshots}
            selectedSnapshotId={selectedSnapshotId}
            comparisonSnapshotId={comparisonSnapshotId}
            onSelectSnapshot={(id) => setSelectedSnapshotId(id)}
            onSelectComparisonSnapshot={(id) => setComparisonSnapshotId(id)}
            isComparing={isComparing}
            onToggleCompareMode={() => {
              setIsComparing(!isComparing);
              if (!isComparing && !comparisonSnapshotId && queryResult.snapshots.length > 1) {
                setComparisonSnapshotId(queryResult.snapshots[queryResult.snapshots.length - 1].id);
              }
            }}
          />

          {/* Single Viewer or Side-by-Side Comparison Workspace */}
          {isComparing && selectedSnapshot && comparisonSnapshot ? (
            <ComparisonView snapshotA={selectedSnapshot} snapshotB={comparisonSnapshot} />
          ) : (
            selectedSnapshot && (
              <SnapshotViewer snapshot={selectedSnapshot} label="HISTORICAL SNAPSHOT VIEW" badgeVariant="cyan" />
            )
          )}
        </div>
      )}
    </ExperienceContainer>
  );
};

export default WebsiteTimeMachineView;
