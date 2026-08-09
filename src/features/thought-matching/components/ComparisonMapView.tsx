'use client';

import React from 'react';
import { Badge } from '@/components/shared/Badge';
import { RelationshipCategory } from '../types';
import { GitCompare, CheckCircle2, XCircle, Layers } from 'lucide-react';
import styles from './ComparisonMapView.module.css';

export interface ComparisonMapViewProps {
  thoughtA: string;
  thoughtB: string;
  relationshipCategory: RelationshipCategory;
  sharedAssumptions: string[];
  differingAssumptions: { premiseA: string; premiseB: string }[];
  differingPriorities: { priorityA: string; priorityB: string }[];
}

const CATEGORY_BADGE_VARIANT: Record<RelationshipCategory, 'cyan' | 'emerald' | 'amber' | 'violet'> = {
  STRONGLY_ALIGNED: 'emerald',
  MOSTLY_ALIGNED: 'cyan',
  PARTIALLY_ALIGNED: 'cyan',
  MIXED: 'amber',
  MOSTLY_DIVERGENT: 'amber',
  STRONGLY_DIVERGENT: 'violet',
};

export const ComparisonMapView: React.FC<ComparisonMapViewProps> = ({
  thoughtA,
  thoughtB,
  relationshipCategory,
  sharedAssumptions,
  differingAssumptions,
  differingPriorities,
}) => {
  return (
    <div className={styles.mapContainer}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          VISUAL IDEA COMPARISON CANVAS
        </span>
        <Badge variant={CATEGORY_BADGE_VARIANT[relationshipCategory]}>
          {relationshipCategory.replace('_', ' ')}
        </Badge>
      </div>

      <div className={styles.layoutGrid}>
        {/* THOUGHT A COLUMN */}
        <div className={styles.thoughtCol}>
          <Badge variant="cyan">THOUGHT A</Badge>
          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.4 }}>
            "{thoughtA}"
          </div>

          {differingPriorities.length > 0 && (
            <div style={{ marginTop: '8px' }}>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                PRIORITIZES (POSITION A)
              </span>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                • {differingPriorities[0].priorityA}
              </div>
            </div>
          )}
        </div>

        {/* SHARED OVERLAP CENTER COLUMN */}
        <div className={styles.overlapCol}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>
            <Layers size={16} />
            <span>SHARED OVERLAP & PREMISES</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {sharedAssumptions.map((asm, idx) => (
              <div key={idx} style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                <CheckCircle2 size={14} style={{ color: 'var(--accent-cyan)', marginTop: '2px', flexShrink: 0 }} />
                <span>{asm}</span>
              </div>
            ))}
          </div>
        </div>

        {/* THOUGHT B COLUMN */}
        <div className={styles.thoughtCol}>
          <Badge variant="violet">THOUGHT B</Badge>
          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.4 }}>
            "{thoughtB}"
          </div>

          {differingPriorities.length > 0 && (
            <div style={{ marginTop: '8px' }}>
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                PRIORITIZES (POSITION B)
              </span>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                • {differingPriorities[0].priorityB}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
