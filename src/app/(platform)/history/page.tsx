'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Container, PageHeader } from '@/components/shared/Container';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { EmptyState } from '@/components/shared/StateDisplays';
import { historyService } from '@/services/history/historyService';
import { getExperienceById } from '@/services/experiences/registry';
import { HistoryEntry } from '@/types/platform';
import { History, Clock, CheckCircle2, Eye } from 'lucide-react';

export default function HistoryPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const list = historyService.getHistoryForUser('usr_dev_01');
    setEntries(list);
  }, []);

  const handleOpenAnalysis = (item: HistoryEntry) => {
    const route = getExperienceById(item.experienceId)?.route;
    if (!route || !item.session) return;
    router.push(`${route}?session=${item.id}`);
  };

  return (
    <Container>
      <PageHeader
        title="Experience History & Logs"
        subtitle="Chronological audit log of completed interactive sessions and result metrics."
        badge={<Badge variant="cyan">{entries.length} History Logs</Badge>}
      />

      {entries.length === 0 ? (
        <EmptyState
          title="No Interactive History Recorded Yet"
          message="Complete any of the 11 available experiences to automatically log your investigation sessions and benchmark results here."
          icon={<History size={40} />}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {entries.map((item) => (
            <GlassCard key={item.id} style={{ borderLeft: '3px solid var(--accent-cyan)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--accent-emerald)' }} />
                  <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {item.experienceTitle}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <Clock size={12} />
                    <span>{new Date(item.timestamp).toLocaleString()}</span>
                  </div>
                  {item.session && (
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<Eye size={14} />}
                      onClick={() => handleOpenAnalysis(item)}
                    >
                      Open Analysis
                    </Button>
                  )}
                </div>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                {item.action}
              </p>
            </GlassCard>
          ))}
        </div>
      )}
    </Container>
  );
}
