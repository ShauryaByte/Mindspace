'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import clsx from 'clsx';
import { Clock, Zap, AlertTriangle, ArrowRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/shared/Button';
import { ReactionTestState, TrialRecord } from '../types';
import { TOTAL_VALID_TRIALS } from '../constants';
import { getRandomDelay, getNowTimestamp } from '../utils/timing';
import styles from './ReactionArea.module.css';

export interface ReactionAreaProps {
  onSessionComplete: (records: TrialRecord[], falseStartCount: number) => void;
}

export const ReactionArea: React.FC<ReactionAreaProps> = ({ onSessionComplete }) => {
  const [state, setState] = useState<ReactionTestState>('WAITING');
  const [trialRecords, setTrialRecords] = useState<TrialRecord[]>([]);
  const [falseStartCount, setFalseStartCount] = useState<number>(0);
  const [currentReactionMs, setCurrentReactionMs] = useState<number | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const hasHandledInputRef = useRef<boolean>(false);

  const currentValidTrialCount = trialRecords.filter((t) => !t.isFalseStart).length;

  const startNextTrial = useCallback(() => {
    hasHandledInputRef.current = false;
    setState('WAITING');
    setCurrentReactionMs(null);

    const delay = getRandomDelay();

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      startTimeRef.current = getNowTimestamp();
      setState('GO');
    }, delay);
  }, []);

  // Initial trial start
  useEffect(() => {
    startNextTrial();
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [startNextTrial]);

  const handleInputTrigger = useCallback(
    (e?: React.SyntheticEvent | KeyboardEvent) => {
      if (e) {
        // Prevent default spacebar scrolling
        if ('key' in e && (e.key === ' ' || e.code === 'Space')) {
          e.preventDefault();
        }
      }

      if (hasHandledInputRef.current) return;

      if (state === 'WAITING') {
        hasHandledInputRef.current = true;
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
        setFalseStartCount((prev) => prev + 1);
        setState('FALSE_START');
      } else if (state === 'GO') {
        hasHandledInputRef.current = true;
        const endTime = getNowTimestamp();
        const reactionMs = Math.max(1, Math.round(endTime - startTimeRef.current));
        setCurrentReactionMs(reactionMs);

        const newRecord: TrialRecord = {
          trialNumber: currentValidTrialCount + 1,
          reactionMs,
          isFalseStart: false,
        };

        const updatedRecords = [...trialRecords, newRecord];
        setTrialRecords(updatedRecords);

        if (updatedRecords.length >= TOTAL_VALID_TRIALS) {
          setState('TRIAL_RESULT');
          // Delegate final session completion on next click or timeout
        } else {
          setState('TRIAL_RESULT');
        }
      }
    },
    [state, trialRecords, currentValidTrialCount]
  );

  // Global Spacebar Keydown Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ') {
        if (state === 'WAITING' || state === 'GO') {
          handleInputTrigger(e);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [state, handleInputTrigger]);

  const handleContainerPointerDown = (e: React.PointerEvent) => {
    if (state === 'WAITING' || state === 'GO') {
      handleInputTrigger(e);
    }
  };

  const handleProceedAfterTrial = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (trialRecords.length >= TOTAL_VALID_TRIALS) {
      onSessionComplete(trialRecords, falseStartCount);
    } else {
      startNextTrial();
    }
  };

  const handleRetryAfterFalseStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    startNextTrial();
  };

  return (
    <div
      className={clsx(
        styles.container,
        state === 'WAITING' && styles.waiting,
        state === 'GO' && styles.go,
        state === 'FALSE_START' && styles.falseStart,
        state === 'TRIAL_RESULT' && styles.trialResult
      )}
      onPointerDown={handleContainerPointerDown}
    >
      <div className={styles.trialBadge}>
        Trial {Math.min(TOTAL_VALID_TRIALS, currentValidTrialCount + 1)} / {TOTAL_VALID_TRIALS}
      </div>

      {state === 'WAITING' && (
        <>
          <div className={styles.iconBox}>
            <Clock size={48} />
          </div>
          <h2 className={styles.title}>WAIT FOR GREEN...</h2>
          <p className={styles.description}>Do not click or tap yet until the screen turns green.</p>
        </>
      )}

      {state === 'GO' && (
        <>
          <div className={styles.iconBox}>
            <Zap size={56} />
          </div>
          <h2 className={styles.title}>CLICK OR TAP NOW!</h2>
          <p className={styles.description}>React as fast as possible!</p>
        </>
      )}

      {state === 'FALSE_START' && (
        <>
          <div className={styles.iconBox}>
            <AlertTriangle size={48} style={{ color: '#ef4444' }} />
          </div>
          <h2 className={styles.title}>TOO SOON!</h2>
          <p className={styles.description}>You reacted before the green signal appeared. Trial not counted.</p>
          <div style={{ marginTop: '20px' }}>
            <Button variant="secondary" onClick={handleRetryAfterFalseStart} icon={<RotateCcw size={16} />}>
              Try Again
            </Button>
          </div>
        </>
      )}

      {state === 'TRIAL_RESULT' && (
        <>
          <div className={styles.iconBox}>
            <Zap size={48} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <h2 className={styles.title}>{currentReactionMs} ms</h2>
          <p className={styles.description}>
            {currentValidTrialCount >= TOTAL_VALID_TRIALS
              ? 'All 5 trials completed!'
              : `Trial ${currentValidTrialCount} recorded.`}
          </p>
          <div style={{ marginTop: '20px' }}>
            <Button variant="primary" onClick={handleProceedAfterTrial}>
              <span>{currentValidTrialCount >= TOTAL_VALID_TRIALS ? 'View Final Results' : 'Next Trial'}</span>
              <ArrowRight size={16} style={{ marginLeft: '6px' }} />
            </Button>
          </div>
        </>
      )}

      {(state === 'WAITING' || state === 'GO') && (
        <div className={styles.instructionHint}>Click, tap, or press Spacebar</div>
      )}
    </div>
  );
};
