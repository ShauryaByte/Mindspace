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
import { History, Clock, CheckCircle2, Eye, FileWarning } from 'lucide-react';
import styles from './page.module.css';

const noopSubscribe = () => () => {};

export default function HistoryPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  // True when the page was opened with an active analysis session (?session=).
  const hasActiveSession = useSyncExternalStore(
    noopSubscribe,
    () => new URLSearchParams(window.location.search).has('session'),
    () => false,
  );

  useEffect(() => {
    const list = historyService.getHistoryForUser('usr_dev_01');
    setEntries(list);
  }, []);

  // Unsaved-changes guard: while an analysis session is open, warn via the
  // native beforeunload dialog before the user leaves or closes the page.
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

  return (
    <Container>
      <PageHeader
        title="Experience History & Logs"
        subtitle="Chronological audit log of completed interactive sessions and result metrics."
        badge={<Badge variant="cyan">{entries.length} History Logs</Badge>}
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

      {entries.length === 0 ? (
        <EmptyState
          title="No Interactive History Recorded Yet"
          message="Complete any of the 11 available experiences to automatically log your investigation sessions and benchmark results here."
          icon={<History size={40} />}
        />
      ) : (
        <div className={styles.list}>
          {entries.map((item) => (
            <article key={item.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <div className={styles.entryTitleRow}>
                  <CheckCircle2 size={16} className={styles.entryCheck} />
                  <span className={styles.entryTitle}>{item.experienceTitle}</span>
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
                </div>
              </div>
              <p className={styles.entryDesc}>{item.action}</p>
            </article>
          ))}
        </div>
      )}
    </Container>
  );
}