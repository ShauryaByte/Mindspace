import React from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { HistoricalSnapshot } from '../types';
import { SnapshotViewer } from './SnapshotViewer';
import { GitCompare, Calendar, ArrowRight, Clock } from 'lucide-react';

export interface ComparisonViewProps {
  snapshotA: HistoricalSnapshot;
  snapshotB: HistoricalSnapshot;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ snapshotA, snapshotB }) => {
  // Calculate time gap in years
  const yearDiff = Math.abs(snapshotB.year - snapshotA.year);

  // Ensure snapshotA is older and snapshotB is newer for clean display
  const [older, newer] =
    snapshotA.timestamp <= snapshotB.timestamp ? [snapshotA, snapshotB] : [snapshotB, snapshotA];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Comparison Summary Banner */}
      <GlassCard style={{ borderLeft: '4px solid var(--accent-violet)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <GitCompare size={20} style={{ color: 'var(--accent-violet)' }} />
            <div>
              <Badge variant="violet">SIDE-BY-SIDE HISTORICAL COMPARISON</Badge>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
                {older.displayDate} ↔ {newer.displayDate}
              </h3>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-tertiary)', padding: '8px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            <Clock size={16} style={{ color: 'var(--accent-amber)' }} />
            <span>Time Gap: {yearDiff} Year{yearDiff === 1 ? '' : 's'} Difference</span>
          </div>
        </div>
      </GlassCard>

      {/* Side-by-Side Dual Snapshot Viewers Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
        <SnapshotViewer snapshot={older} label="OLDER CAPTURE (SNAPSHOT A)" badgeVariant="cyan" />
        <SnapshotViewer snapshot={newer} label="NEWER CAPTURE (SNAPSHOT B)" badgeVariant="violet" />
      </div>
    </div>
  );
};
