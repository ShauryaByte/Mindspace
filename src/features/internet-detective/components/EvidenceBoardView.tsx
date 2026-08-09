'use client';

import React, { useState } from 'react';
import clsx from 'clsx';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import {
  InvestigationCase,
  EvidenceItem,
  UserEvidenceClassification,
  ContradictionAnalysisResponse,
} from '../types';
import {
  BookOpen,
  Bookmark,
  ExternalLink,
  Sparkles,
  Calendar,
  FileText,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import styles from './EvidenceBoardView.module.css';

export interface EvidenceBoardViewProps {
  investigationCase: InvestigationCase;
  evidenceItems: EvidenceItem[];
  userClassifications: Record<string, UserEvidenceClassification>;
  bookmarkedIds: Set<string>;
  notebookText: string;
  contradictionAnalysis: ContradictionAnalysisResponse | null;
  onToggleClassification: (evidenceId: string, classification: UserEvidenceClassification) => void;
  onToggleBookmark: (evidenceId: string) => void;
  onUpdateNotebook: (text: string) => void;
  onFindContradictions: () => void;
  onProceedToHypothesis: () => void;
  isLoadingAi: boolean;
}

const SOURCE_TYPE_LABEL: Record<string, { label: string; variant: 'emerald' | 'cyan' | 'amber' | 'violet' }> = {
  PRIMARY_OFFICIAL: { label: 'Primary Official', variant: 'emerald' },
  INDEPENDENT_REPORTING: { label: 'Independent Reporting', variant: 'cyan' },
  SECONDARY_ANALYSIS: { label: 'Secondary Analysis', variant: 'cyan' },
  OPINION_COMMENTARY: { label: 'Opinion / Commentary', variant: 'amber' },
  COMMUNITY_FORUM: { label: 'Community Forum', variant: 'violet' },
};

export const EvidenceBoardView: React.FC<EvidenceBoardViewProps> = ({
  investigationCase,
  evidenceItems,
  userClassifications,
  bookmarkedIds,
  notebookText,
  contradictionAnalysis,
  onToggleClassification,
  onToggleBookmark,
  onUpdateNotebook,
  onFindContradictions,
  onProceedToHypothesis,
  isLoadingAi,
}) => {
  const [activeTab, setActiveTab] = useState<'EVIDENCE' | 'SOURCES' | 'TIMELINE' | 'NOTEBOOK'>('EVIDENCE');

  return (
    <div className={styles.workspaceContainer}>
      {/* Workspace Navigation Bar */}
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant="cyan">CASE WORKSPACE</Badge>
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {investigationCase.title}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button
              variant={activeTab === 'EVIDENCE' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setActiveTab('EVIDENCE')}
            >
              Evidence Items ({evidenceItems.length})
            </Button>
            <Button
              variant={activeTab === 'SOURCES' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setActiveTab('SOURCES')}
            >
              Sources ({investigationCase.sources.length})
            </Button>
            <Button
              variant={activeTab === 'TIMELINE' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setActiveTab('TIMELINE')}
            >
              Timeline ({investigationCase.timeline.length})
            </Button>
            <Button
              variant={activeTab === 'NOTEBOOK' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setActiveTab('NOTEBOOK')}
            >
              Notebook Notes
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* Main Workspace Layout */}
      <div className={styles.workspaceGrid}>
        {/* Left Column: Active Tab Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* TAB 1: EVIDENCE CARDS */}
          {activeTab === 'EVIDENCE' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  CASE EVIDENCE ITEMS
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isLoadingAi}
                  onClick={onFindContradictions}
                  icon={<Sparkles size={14} />}
                >
                  {isLoadingAi ? 'Analyzing Contradictions...' : 'Find Contradictions (AI)'}
                </Button>
              </div>

              {/* Contradiction Analysis Banner if available */}
              {contradictionAnalysis && (
                <GlassCard style={{ background: 'rgba(245, 158, 11, 0.08)', borderColor: 'var(--accent-amber)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-amber)', textTransform: 'uppercase', marginBottom: '6px' }}>
                    <AlertTriangle size={16} />
                    <span>Contradiction Analysis Summary</span>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5, marginBottom: '8px' }}>
                    {contradictionAnalysis.analysisSummary}
                  </p>
                  {contradictionAnalysis.conflictingPairs.map((pair, idx) => (
                    <div key={idx} style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', background: 'var(--bg-tertiary)', padding: '8px 10px', borderRadius: 'var(--radius-sm)', marginTop: '4px' }}>
                      • {pair.explanation}
                    </div>
                  ))}
                </GlassCard>
              )}

              {/* Evidence Cards */}
              {evidenceItems.map((item) => {
                const isBookmarked = bookmarkedIds.has(item.id);
                const currentClassification = userClassifications[item.id] || 'UNCLEAR';

                return (
                  <div
                    key={item.id}
                    className={clsx(styles.evidenceCard, isBookmarked && styles.bookmarkedCard)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Badge variant="cyan">{item.evidenceType}</Badge>
                        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>From: {item.sourceName}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleBookmark(item.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: isBookmarked ? 'var(--accent-cyan)' : 'var(--text-muted)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.75rem',
                        }}
                      >
                        <Bookmark size={14} fill={isBookmarked ? 'currentColor' : 'none'} />
                        <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                      </button>
                    </div>

                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {item.title}
                    </h4>

                    <div style={{ background: 'var(--bg-secondary)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--border-accent)', fontStyle: 'italic', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      "{item.excerpt}"
                    </div>

                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                      Claim: {item.claim}
                    </div>

                    {/* User Classification Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: '8px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>MY CLASSIFICATION:</span>

                      <div style={{ display: 'flex', gap: '4px' }}>
                        {(['SUPPORTS', 'CONTRADICTS', 'NEUTRAL', 'UNCLEAR'] as UserEvidenceClassification[]).map((cls) => (
                          <button
                            key={cls}
                            type="button"
                            onClick={() => onToggleClassification(item.id, cls)}
                            style={{
                              background: currentClassification === cls ? 'var(--accent-cyan)' : 'var(--bg-secondary)',
                              color: currentClassification === cls ? '#000000' : 'var(--text-secondary)',
                              border: '1px solid var(--border-subtle)',
                              borderRadius: 'var(--radius-pill)',
                              padding: '2px 8px',
                              fontSize: '0.6875rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {cls}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: SOURCES */}
          {activeTab === 'SOURCES' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                VERIFIED CASE SOURCES & RELIABILITY CONTEXT
              </span>

              {investigationCase.sources.map((src) => {
                const st = SOURCE_TYPE_LABEL[src.sourceType] || { label: src.sourceType, variant: 'cyan' };

                return (
                  <GlassCard key={src.id}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {src.name}
                      </h4>
                      <Badge variant={st.variant}>{st.label}</Badge>
                    </div>

                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4, marginBottom: '8px' }}>
                      {src.reliabilityContext}
                    </p>

                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                    >
                      <ExternalLink size={12} />
                      <span>{src.domain}</span>
                    </a>
                  </GlassCard>
                );
              })}
            </div>
          )}

          {/* TAB 3: TIMELINE */}
          {activeTab === 'TIMELINE' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                CASE EVENT TIMELINE
              </span>

              {investigationCase.timeline.map((evt) => (
                <GlassCard key={evt.id} style={{ borderLeft: '3px solid var(--accent-cyan)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '4px' }}>
                    <Calendar size={12} />
                    <span>{evt.date}</span>
                  </div>
                  <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                    {evt.eventTitle}
                  </h4>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {evt.description}
                  </p>
                </GlassCard>
              ))}
            </div>
          )}

          {/* TAB 4: NOTEBOOK */}
          {activeTab === 'NOTEBOOK' && (
            <GlassCard>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                <FileText size={14} />
                <span>INVESTIGATION NOTEBOOK (LOCAL SESSION NOTES)</span>
              </div>
              <textarea
                rows={10}
                placeholder="Record your observations, key contradictions, and notes on source reliability..."
                value={notebookText}
                onChange={(e) => onUpdateNotebook(e.target.value)}
                style={{
                  width: '100%',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '12px',
                  color: 'var(--text-primary)',
                  fontSize: '0.875rem',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  outline: 'none',
                }}
              />
            </GlassCard>
          )}
        </div>

        {/* Right Column: Case Summary & Proceed Control */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <GlassCard>
            <h4 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>
              INVESTIGATION PROGRESS SUMMARY
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              <div>• Classified Evidence: {Object.keys(userClassifications).length} / {evidenceItems.length}</div>
              <div>• Bookmarked Items: {bookmarkedIds.size}</div>
              <div>• Contradiction Analysis: {contradictionAnalysis ? 'Completed' : 'Not Requested'}</div>
            </div>

            <Button
              variant="primary"
              size="md"
              style={{ width: '100%' }}
              onClick={onProceedToHypothesis}
              icon={<ArrowRight size={16} />}
            >
              FORMULATE HYPOTHESIS & CONCLUSION
            </Button>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
