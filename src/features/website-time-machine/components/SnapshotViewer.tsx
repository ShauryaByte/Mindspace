import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { HistoricalSnapshot } from '../types';
import { ExternalLink, ShieldCheck, Globe, Calendar, AlertTriangle } from 'lucide-react';

export interface SnapshotViewerProps {
  snapshot: HistoricalSnapshot;
  label?: string;
  badgeVariant?: 'cyan' | 'violet' | 'emerald';
}

export const SnapshotViewer: React.FC<SnapshotViewerProps> = ({
  snapshot,
  label = 'HISTORICAL SNAPSHOT VIEW',
  badgeVariant = 'cyan',
}) => {
  const [iframeError, setIframeError] = useState(false);

  return (
    <GlassCard style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '12px' }}>
      {/* Header Metadata Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Badge variant={badgeVariant}>{label}</Badge>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            <Calendar size={14} style={{ color: 'var(--accent-cyan)' }} />
            <span>{snapshot.displayDate}</span>
          </div>
        </div>

        <a
          href={snapshot.archiveUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: 'none' }}
        >
          <Button variant="secondary" size="sm" icon={<ExternalLink size={14} />}>
            Open Archive Direct
          </Button>
        </a>
      </div>

      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <Globe size={12} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {snapshot.archiveUrl}
        </span>
      </div>

      {/* Embedded Iframe Container with Fallback */}
      <div
        style={{
          width: '100%',
          height: '520px',
          background: '#ffffff',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {iframeError ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: 'var(--bg-tertiary)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
              textAlign: 'center',
              gap: '12px',
            }}
          >
            <AlertTriangle size={32} style={{ color: 'var(--accent-amber)' }} />
            <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Direct Embed Restricted by Domain Security
            </h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', maxWidth: '400px', lineHeight: 1.5 }}>
              This historical page restricts direct iframe embedding via security headers (X-Frame-Options / CSP).
            </p>
            <a
              href={snapshot.archiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none' }}
            >
              <Button variant="primary" size="md" icon={<ExternalLink size={16} />}>
                View Historical Snapshot on Wayback Machine
              </Button>
            </a>
          </div>
        ) : (
          <iframe
            src={snapshot.archiveUrl}
            title={`Historical Snapshot ${snapshot.displayDate}`}
            sandbox="allow-scripts allow-same-origin"
            onError={() => setIframeError(true)}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
            }}
          />
        )}
      </div>
    </GlassCard>
  );
};
