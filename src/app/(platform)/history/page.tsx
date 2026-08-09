'use client';

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { Container, PageHeader } from '@/components/shared/Container';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { EmptyState } from '@/components/shared/StateDisplays';
import { historyService } from '@/services/history/historyService';
import { getExperienceById } from '@/services/experiences/registry';
import { HistoryEntry } from '@/types/platform';
import { History, Clock, CheckCircle2, Eye, FileWarning, Trash2, Cloud, HardDrive } from 'lucide-react';
import styles from './page.module.css';

const noopSubscribe = () => () => {};

export default function HistoryPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // True when the page was opened with an active analysis session (?session=).
  const hasActiveSession = useSyncExternalStore(
    noopSubscribe,
    () => new URLSearchParams(window.location.search).has('session'),
    () => false,
  );

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const list = await historyService.fetchMergedHistory();
      setEntries(list);
    } catch {
      setEntries(historyService.getLocalHistory());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  // Unsaved-changes guard
  useEffect(() => {
    if (!hasActiveSession) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasActiveSession]);

  const handleOpenAnalysis = (item: HistoryEntry) => {
    const route = getExperienceById(item.experienceId)?.route;
    if (!route || !item.session) return;
    router.push(`${route}?session=${item.id}`);
  };

  const handleDeleteEntry = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await historyService.deleteEntry(id);
    await loadHistory();
  };

  const isCloudEntry = (item: HistoryEntry) => {
    // UUID format check for cloud history rows
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.id);
  };

  return (
    <Container>
      <PageHeader
        title="Experience History & Logs"
        subtitle="Chronological audit log of completed interactive sessions, cross-device cloud persistence, and result metrics."
        badge={<Badge variant="cyan">{entries.length} Sessions Logged</Badge>}
      />

      {hasActiveSession && (
        <div className={styles.sessionNotice} role="status">
          <FileWarning size={16} className={styles.sessionNoticeIcon} />
          <span>
            <strong>Analysis session in progress.</strong> Unsaved notes will be
            lost if you leave — your browser will ask you to confirm before
            closing or navigating away.
          </span>
        </div>
      )}

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '14px' }}>
          Syncing history logs...
        </div>
      ) : entries.length === 0 ? (
        <EmptyState
          title="No Interactive History Recorded Yet"
          message="Complete any of the 13 available experiences to automatically log your investigation sessions and benchmark results here."
          icon={<History size={40} />}
        />
      ) : (
        <div className={styles.list}>
          {entries.map((item) => {
            const cloud = isCloudEntry(item);
            return (
              <article key={item.id} className={styles.entry}>
                <div className={styles.entryHeader}>
                  <div className={styles.entryTitleRow}>
                    <CheckCircle2 size={16} className={styles.entryCheck} />
                    <span className={styles.entryTitle}>{item.experienceTitle}</span>

                    <span style={{ marginLeft: '4px' }}>
                      <Badge variant={cloud ? 'cyan' : 'muted'}>
                        {cloud ? <Cloud size={10} style={{ marginRight: '4px' }} /> : <HardDrive size={10} style={{ marginRight: '4px' }} />}
                        {cloud ? 'Cloud' : 'Device'}
                      </Badge>
                    </span>
                  </div>

                  <div className={styles.entryMeta}>
                    <span className={styles.entryTime}>
                      <Clock size={12} />
                      <span>{new Date(item.timestamp).toLocaleString()}</span>
                    </span>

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

                    <button
                      type="button"
                      onClick={(e) => handleDeleteEntry(item.id, e)}
                      className={styles.deleteBtn}
                      title="Delete session log"
                      aria-label={`Delete ${item.experienceTitle} session`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <p className={styles.entryDesc}>{item.action}</p>
              </article>
            );
          })}
        </div>
      )}
    </Container>
  );
}