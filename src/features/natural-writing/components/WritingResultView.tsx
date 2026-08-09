'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Accordion } from '@/components/shared/Accordion';
import { NaturalWritingResponse } from '../types';
import { Copy, Check, RotateCcw, Sparkles, FileText, ArrowRightLeft } from 'lucide-react';
import styles from '../NaturalWriting.module.css';

export interface WritingResultViewProps {
  result: NaturalWritingResponse;
  onRestart: () => void;
}

export const WritingResultView: React.FC<WritingResultViewProps> = ({ result, onRestart }) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [showCompare, setShowCompare] = useState<boolean>(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.rewrittenText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard write fallback if permission restricted
    }
  };

  return (
    <div className={styles.resultContainer}>
      {/* LEVEL 1: HERO REWRITTEN TEXT CARD */}
      <GlassCard className={styles.rewrittenCard}>
        <div className={styles.resultHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={20} style={{ color: 'var(--accent-cyan)' }} />
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {result.title}
            </h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant={result.mode === 'GRAMMAR' ? 'emerald' : 'cyan'}>
              {result.mode} MODE (L{result.complexity})
            </Badge>
            <Button variant="secondary" size="sm" onClick={handleCopy} icon={copied ? <Check size={14} /> : <Copy size={14} />}>
              {copied ? 'Copied' : 'Copy Text'}
            </Button>
          </div>
        </div>

        <div className={styles.resultText}>{result.rewrittenText}</div>

        <div className={styles.actionRow}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowCompare(!showCompare)}
            icon={<ArrowRightLeft size={14} />}
          >
            {showCompare ? 'Hide Input Comparison' : 'Compare Original vs Refined'}
          </Button>

          <Button variant="secondary" size="sm" onClick={onRestart} icon={<RotateCcw size={14} />}>
            Refine Another Text
          </Button>
        </div>
      </GlassCard>

      {/* COMPARISON VIEW (TOGGLE) */}
      {showCompare && (
        <GlassCard>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
            Side-by-Side Comparison
          </h4>
          <div className={styles.compareGrid}>
            <div>
              <span className={styles.label}>Original Input</span>
              <div className={styles.compareBox} style={{ marginTop: '4px' }}>
                {result.originalText}
              </div>
            </div>
            <div>
              <span className={styles.label}>Refined Output</span>
              <div className={styles.compareBox} style={{ marginTop: '4px', borderColor: 'var(--border-accent)', color: 'var(--text-primary)' }}>
                {result.rewrittenText}
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* LEVEL 2: SUMMARY & IMPROVEMENTS */}
      <GlassCard>
        <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
          Summary of Enhancements
        </h4>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {result.summaryOfChanges}
        </p>

        {result.keyImprovements.length > 0 && (
          <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {result.keyImprovements.map((imp, idx) => (
              <Badge key={idx} variant="muted">
                ✓ {imp}
              </Badge>
            ))}
          </div>
        )}
      </GlassCard>

      {/* LEVEL 3: DETAILED CHANGES ACCORDION */}
      {result.changes && result.changes.length > 0 && (
        <Accordion title={`Granular Adjustments (${result.changes.length})`}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {result.changes.map((chg, idx) => (
              <div
                key={idx}
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--surface-inset)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>
                  {chg.type}:
                </span>{' '}
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  {chg.description}
                </span>
              </div>
            ))}
          </div>
        </Accordion>
      )}
    </div>
  );
};
