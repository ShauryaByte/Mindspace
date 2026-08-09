'use client';

import React from 'react';
import clsx from 'clsx';
import { HistoricalSnapshot } from '../types';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Calendar, ArrowLeft, ArrowRight, GitCompare } from 'lucide-react';
import styles from './TimelineNavView.module.css';

export interface TimelineNavViewProps {
  snapshots: HistoricalSnapshot[];
  selectedSnapshotId: string;
  comparisonSnapshotId?: string;
  onSelectSnapshot: (snapshotId: string) => void;
  onSelectComparisonSnapshot?: (snapshotId: string) => void;
  isComparing: boolean;
  onToggleCompareMode: () => void;
}

export const TimelineNavView: React.FC<TimelineNavViewProps> = ({
  snapshots,
  selectedSnapshotId,
  comparisonSnapshotId,
  onSelectSnapshot,
  onSelectComparisonSnapshot,
  isComparing,
  onToggleCompareMode,
}) => {
  const selectedIndex = snapshots.findIndex((s) => s.id === selectedSnapshotId);

  const handlePrev = () => {
    if (selectedIndex > 0) {
      onSelectSnapshot(snapshots[selectedIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (selectedIndex < snapshots.length - 1) {
      onSelectSnapshot(snapshots[selectedIndex + 1].id);
    }
  };

  return (
    <div className={styles.timelineContainer}>
      {/* Timeline Controls Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={16} style={{ color: 'var(--accent-cyan)' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            HISTORICAL TIMELINE ({snapshots.length} CAPTURES FOUND)
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Button
            variant={isComparing ? 'primary' : 'secondary'}
            size="sm"
            onClick={onToggleCompareMode}
            icon={<GitCompare size={14} />}
          >
            {isComparing ? 'Exit Comparison Mode' : 'Compare Two Snapshots'}
          </Button>

          <div style={{ display: 'flex', gap: '4px' }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={handlePrev}
              disabled={selectedIndex <= 0}
              icon={<ArrowLeft size={14} />}
            >
              Older
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleNext}
              disabled={selectedIndex >= snapshots.length - 1}
            >
              <span>Newer</span>
              <ArrowRight size={14} style={{ marginLeft: '4px' }} />
            </Button>
          </div>
        </div>
      </div>

      {/* Horizontal Interactive Timeline Nodes */}
      <div className={styles.timelineTrack}>
        {snapshots.map((snap) => {
          const isPrimary = snap.id === selectedSnapshotId;
          const isCompare = snap.id === comparisonSnapshotId;

          return (
            <div
              key={snap.id}
              onClick={() => {
                if (isComparing && onSelectComparisonSnapshot && !isPrimary) {
                  onSelectComparisonSnapshot(snap.id);
                } else {
                  onSelectSnapshot(snap.id);
                }
              }}
              className={clsx(
                styles.nodeCard,
                isPrimary && styles.activeNode,
                isCompare && styles.compareNode
              )}
            >
              <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: isPrimary ? 'var(--accent-cyan)' : isCompare ? 'var(--accent-violet)' : 'var(--text-primary)' }}>
                {snap.year}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {snap.displayDate}
              </span>
              {isPrimary && <Badge variant="cyan">PRIMARY</Badge>}
              {isCompare && <Badge variant="violet">COMPARE</Badge>}
            </div>
          );
        })}
      </div>
    </div>
  );
};
