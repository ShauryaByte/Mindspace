'use client';

import React, { useState, useEffect } from 'react';
import { History, CloudUpload, ShieldCheck, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { HistoryEntry } from '@/types/platform';
import styles from './HistoryMigrationModal.module.css';

const MIGRATED_FLAG_KEY = 'mindspace_history_migrated_v1';
const HISTORY_STORAGE_KEY = 'mindspace_history_entries_v1';

export const HistoryMigrationModal: React.FC = () => {
  const [localCount, setLocalCount] = useState<number>(0);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isMigrating, setIsMigrating] = useState<boolean>(false);

  useEffect(() => {
    async function checkLocalHistory() {
      if (typeof window === 'undefined') return;

      const alreadyPrompted = localStorage.getItem(MIGRATED_FLAG_KEY);
      if (alreadyPrompted) return;

      const rawHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!rawHistory) return;

      try {
        const parsed = JSON.parse(rawHistory);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Verify user is authenticated
          const supabase = createClient();
          const { data: { user } } = await supabase.auth.getUser();

          if (user) {
            setLocalCount(parsed.length);
            setIsOpen(true);
          }
        }
      } catch {
        // Safe parse fallback
      }
    }

    checkLocalHistory();
  }, []);

  const handleImport = async () => {
    setIsMigrating(true);
    try {
      const rawHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (rawHistory) {
        const parsed: HistoryEntry[] = JSON.parse(rawHistory);
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user && Array.isArray(parsed)) {
          // Prepare clean cloud session rows
          const rowsToInsert = parsed.map((entry) => ({
            user_id: user.id,
            experience_id: entry.experienceId,
            experience_title: entry.experienceTitle,
            action: entry.action,
            input_data: entry.session?.input || {},
            result_data: entry.session?.result || {},
            created_at: entry.timestamp || new Date().toISOString(),
          }));

          await supabase.from('history_sessions').insert(rowsToInsert);
        }
      }
    } catch {
      // Safe fallback
    } finally {
      setIsMigrating(false);
      localStorage.setItem(MIGRATED_FLAG_KEY, 'true');
      setIsOpen(false);
    }
  };

  const handleSkip = () => {
    localStorage.setItem(MIGRATED_FLAG_KEY, 'true');
    setIsOpen(false);
  };

  if (!isOpen || localCount === 0) return null;

  return (
    <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="migration-title">
      <div className={styles.modalCard}>
        <button
          type="button"
          onClick={handleSkip}
          className={styles.closeBtn}
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>

        <div className={styles.iconWrapper}>
          <History size={28} style={{ color: 'var(--accent-cyan)' }} />
        </div>

        <h3 id="migration-title" className={styles.title}>
          Import Saved History to Account?
        </h3>

        <p className={styles.description}>
          We found <strong>{localCount}</strong> saved cognitive session{localCount > 1 ? 's' : ''} stored locally on this device. Would you like to import them to your MINDSPACE cloud identity?
        </p>

        <div className={styles.infoBox}>
          <ShieldCheck size={16} style={{ color: 'var(--accent-emerald)', flexShrink: 0 }} />
          <span>Only valid session data will be securely backed up to your account.</span>
        </div>

        <div className={styles.actionGroup}>
          <button
            type="button"
            onClick={handleImport}
            disabled={isMigrating}
            className={styles.importBtn}
          >
            <CloudUpload size={16} />
            <span>{isMigrating ? 'Importing...' : 'Import to My Account'}</span>
          </button>

          <button
            type="button"
            onClick={handleSkip}
            disabled={isMigrating}
            className={styles.keepBtn}
          >
            <span>Keep on Device Only</span>
          </button>
        </div>
      </div>
    </div>
  );
};
