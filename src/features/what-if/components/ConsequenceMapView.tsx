'use client';

import React from 'react';
import clsx from 'clsx';
import { ConsequenceItem, AlternativeBranch, UncertaintyLevel } from '../types';
import { Badge } from '@/components/shared/Badge';
import { GitBranch, ArrowDownRight, AlertTriangle, ShieldCheck } from 'lucide-react';
import styles from './ConsequenceMapView.module.css';

export interface ConsequenceMapViewProps {
  scenarioTitle: string;
  immediateEffects: ConsequenceItem[];
  secondOrderEffects: ConsequenceItem[];
  alternativeBranches: AlternativeBranch[];
  onSelectBranch?: (branchId: string) => void;
  selectedNodeId?: string;
  onSelectNode?: (nodeId: string) => void;
}

const UNCERTAINTY_BADGE_VARIANT: Record<UncertaintyLevel, 'cyan' | 'emerald' | 'amber' | 'violet'> = {
  HIGHLY_PLAUSIBLE: 'cyan',
  PLAUSIBLE: 'emerald',
  UNCERTAIN: 'amber',
  HIGHLY_SPECULATIVE: 'violet',
};

export const ConsequenceMapView: React.FC<ConsequenceMapViewProps> = ({
  scenarioTitle,
  immediateEffects,
  secondOrderEffects,
  alternativeBranches,
  onSelectBranch,
  selectedNodeId,
  onSelectNode,
}) => {
  return (
    <div className={styles.mapContainer}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          VISUAL CONSEQUENCE MAP
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Click any consequence node to inspect details
        </span>
      </div>

      <div className={styles.treeGrid}>
        {/* ROOT HYPOTHETICAL NODE */}
        <div
          style={{
            background: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid var(--border-accent)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <GitBranch size={20} style={{ color: 'var(--accent-cyan)' }} />
          <div>
            <span style={{ fontSize: '0.6875rem', color: 'var(--accent-cyan)', fontWeight: 700, textTransform: 'uppercase' }}>
              HYPOTHETICAL ROOT
            </span>
            <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              "{scenarioTitle}"
            </div>
          </div>
        </div>

        {/* FIRST-ORDER EFFECTS */}
        <div className={styles.levelSection}>
          <div className={styles.levelTitle}>
            <span>Level 1: First-Order Consequences ({immediateEffects.length})</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
          </div>

          <div className={styles.nodeList}>
            {immediateEffects.map((item) => {
              const isSelected = selectedNodeId === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectNode?.(item.id)}
                  className={clsx(styles.consequenceCard, isSelected && styles.activeCard)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Badge variant={UNCERTAINTY_BADGE_VARIANT[item.uncertainty]}>
                      {item.uncertainty.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {item.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECOND-ORDER EFFECTS */}
        <div className={styles.levelSection}>
          <div className={styles.levelTitle}>
            <span>Level 2: Second-Order Consequences ({secondOrderEffects.length})</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
          </div>

          <div className={styles.nodeList}>
            {secondOrderEffects.map((item) => {
              const isSelected = selectedNodeId === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectNode?.(item.id)}
                  className={clsx(styles.consequenceCard, isSelected && styles.activeCard)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Badge variant={UNCERTAINTY_BADGE_VARIANT[item.uncertainty]}>
                      {item.uncertainty.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {item.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ALTERNATIVE BRANCHES */}
        {alternativeBranches.length > 0 && (
          <div className={styles.levelSection}>
            <div className={styles.levelTitle}>
              <span>Alternative Exploration Branches ({alternativeBranches.length})</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
            </div>

            <div className={styles.nodeList}>
              {alternativeBranches.map((branch) => (
                <div
                  key={branch.id}
                  style={{
                    background: 'rgba(168, 85, 247, 0.08)',
                    border: '1px solid var(--border-accent)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div>
                    <Badge variant="violet">BRANCH</Badge>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '6px' }}>
                      {branch.branchTitle}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      {branch.premise}
                    </div>
                  </div>

                  {onSelectBranch && (
                    <button
                      onClick={() => onSelectBranch(branch.id)}
                      style={{
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '6px 12px',
                        color: 'var(--accent-cyan)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        alignSelf: 'flex-start',
                      }}
                    >
                      <ArrowDownRight size={14} />
                      <span>EXPLORE THIS BRANCH</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
