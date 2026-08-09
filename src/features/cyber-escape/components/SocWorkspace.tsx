'use client';

import React, { useState, useMemo } from 'react';
import clsx from 'clsx';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Input } from '@/components/shared/Input';
import {
  CyberScenario,
  LogEvent,
  LogType,
  EventSeverity,
  UserEventMarking,
  HintResponse,
} from '../types';
import {
  Terminal,
  Search,
  Filter,
  Sparkles,
  Calendar,
  Shield,
  FileText,
  X,
  ArrowRight,
  Bookmark,
  CheckCircle2,
} from 'lucide-react';
import styles from './SocWorkspace.module.css';

export interface SocWorkspaceProps {
  scenario: CyberScenario;
  userMarkings: Record<string, UserEventMarking>;
  notebookText: string;
  remainingHints: number;
  hintData: HintResponse | null;
  onToggleMarking: (eventId: string, marking: UserEventMarking) => void;
  onUpdateNotebook: (text: string) => void;
  onAskHint: () => void;
  onProceedToVerdict: () => void;
  isLoadingHint: boolean;
}

const SEVERITY_BADGE_VARIANT: Record<EventSeverity, 'emerald' | 'cyan' | 'amber' | 'violet'> = {
  INFO: 'emerald',
  LOW: 'emerald',
  MEDIUM: 'cyan',
  HIGH: 'amber',
  CRITICAL: 'amber',
};

export const SocWorkspace: React.FC<SocWorkspaceProps> = ({
  scenario,
  userMarkings,
  notebookText,
  remainingHints,
  hintData,
  onToggleMarking,
  onUpdateNotebook,
  onAskHint,
  onProceedToVerdict,
  isLoadingHint,
}) => {
  const [activeTab, setActiveTab] = useState<'LOGS' | 'TIMELINE' | 'IOCS' | 'NOTEBOOK'>('LOGS');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [selectedEvent, setSelectedEvent] = useState<LogEvent | null>(null);

  // Deterministic Filtering of Logs
  const filteredEvents = useMemo(() => {
    return scenario.events.filter((evt) => {
      if (filterType !== 'ALL' && evt.logType !== filterType) return false;
      if (filterSeverity !== 'ALL' && evt.severity !== filterSeverity) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchMsg = evt.message.toLowerCase().includes(q);
        const matchHost = evt.host.toLowerCase().includes(q);
        const matchUser = evt.user.toLowerCase().includes(q);
        const matchIp = evt.sourceIp.includes(q) || evt.destinationIp.includes(q);
        if (!matchMsg && !matchHost && !matchUser && !matchIp) return false;
      }
      return true;
    });
  }, [scenario.events, filterType, filterSeverity, searchQuery]);

  return (
    <div className={styles.workspaceContainer}>
      {/* Workspace Bar */}
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Badge variant="amber">SOC CONSOLE</Badge>
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {scenario.title} ({scenario.events.length} Telemetry Events)
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button
              variant={activeTab === 'LOGS' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setActiveTab('LOGS')}
            >
              Logs ({filteredEvents.length})
            </Button>
            <Button
              variant={activeTab === 'TIMELINE' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setActiveTab('TIMELINE')}
            >
              Timeline
            </Button>
            <Button
              variant={activeTab === 'IOCS' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setActiveTab('IOCS')}
            >
              IOCs ({scenario.indicators.length})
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

      {/* Main Content Area */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
        {/* TAB 1: LOG VIEWER */}
        {activeTab === 'LOGS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Log Controls Bar: Filter & Search */}
            <GlassCard>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>LOG TYPE:</span>
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      style={{
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-pill)',
                        padding: '4px 10px',
                        color: 'var(--text-primary)',
                        fontSize: '0.75rem',
                        outline: 'none',
                      }}
                    >
                      <option value="ALL">ALL TYPES</option>
                      <option value="WINDOWS_EVENT">WINDOWS EVENT</option>
                      <option value="AUTHENTICATION">AUTHENTICATION</option>
                      <option value="DNS">DNS</option>
                      <option value="PROCESS">PROCESS</option>
                      <option value="FIREWALL">FIREWALL</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>SEVERITY:</span>
                    <select
                      value={filterSeverity}
                      onChange={(e) => setFilterSeverity(e.target.value)}
                      style={{
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-pill)',
                        padding: '4px 10px',
                        color: 'var(--text-primary)',
                        fontSize: '0.75rem',
                        outline: 'none',
                      }}
                    >
                      <option value="ALL">ALL SEVERITIES</option>
                      <option value="CRITICAL">CRITICAL</option>
                      <option value="HIGH">HIGH</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="INFO">INFO</option>
                    </select>
                  </div>

                  <div style={{ flex: 1, minWidth: '180px' }}>
                    <input
                      type="text"
                      placeholder="Search telemetry message, host, user, IP..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        width: '100%',
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-pill)',
                        padding: '4px 12px',
                        color: 'var(--text-primary)',
                        fontSize: '0.75rem',
                        outline: 'none',
                      }}
                    />
                  </div>
                </div>

                {/* Hint Request Action */}
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isLoadingHint || remainingHints <= 0}
                  onClick={onAskHint}
                  icon={<Sparkles size={14} />}
                >
                  {isLoadingHint ? 'Fetching Hint...' : `Ask for Hint (${remainingHints} Left)`}
                </Button>
              </div>

              {/* Hint Display Banner */}
              {hintData && (
                <div style={{ marginTop: '12px', background: 'rgba(56, 189, 248, 0.08)', border: '1px solid var(--border-accent)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', fontSize: '0.8125rem', color: 'var(--text-primary)' }}>
                  💡 <strong>Senior SOC Analyst Hint:</strong> {hintData.hintMessage}
                </div>
              )}
            </GlassCard>

            {/* Log Telemetry Table */}
            <div className={styles.tableWrapper}>
              <table className={styles.logTable}>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Log Type</th>
                    <th>Severity</th>
                    <th>Host / User</th>
                    <th>Source -&gt; Destination</th>
                    <th>Message Telemetry</th>
                    <th>Marking</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((evt) => {
                    const marking = userMarkings[evt.id];
                    const isSelected = selectedEvent?.id === evt.id;

                    return (
                      <tr
                        key={evt.id}
                        onClick={() => setSelectedEvent(evt)}
                        className={clsx(
                          styles.logRow,
                          marking === 'SUSPICIOUS' && styles.suspiciousRow,
                          isSelected && styles.selectedRow
                        )}
                      >
                        <td style={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{evt.timestamp}</td>
                        <td>
                          <Badge variant="cyan">{evt.logType}</Badge>
                        </td>
                        <td>
                          <Badge variant={SEVERITY_BADGE_VARIANT[evt.severity]}>{evt.severity}</Badge>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{evt.host}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{evt.user}</div>
                        </td>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                          {evt.sourceIp} -&gt; {evt.destinationIp}
                        </td>
                        <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {evt.message}
                        </td>
                        <td>
                          {marking ? (
                            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                              {marking}
                            </span>
                          ) : (
                            <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Mobile stacked SOC log records (same fields as the table above) */}
              <div className={styles.mobileLogList}>
                {filteredEvents.map((evt) => {
                  const marking = userMarkings[evt.id];
                  const isSelected = selectedEvent?.id === evt.id;

                  return (
                    <div
                      key={evt.id}
                      onClick={() => setSelectedEvent(evt)}
                      className={clsx(
                        styles.mobileLogCard,
                        marking === 'SUSPICIOUS' && styles.suspiciousRow,
                        isSelected && styles.selectedRow
                      )}
                    >
                      <div className={styles.mobileLogCardHead}>
                        <span className={styles.mobileLogTimestamp}>{evt.timestamp}</span>
                        <Badge variant={SEVERITY_BADGE_VARIANT[evt.severity]}>{evt.severity}</Badge>
                      </div>
                      <div className={styles.mobileLogRow}>
                        <span className={styles.mobileLogLabel}>Log Type</span>
                        <Badge variant="cyan">{evt.logType}</Badge>
                      </div>
                      <div className={styles.mobileLogRow}>
                        <span className={styles.mobileLogLabel}>Host</span>
                        <span className={`${styles.mobileLogValue} ${styles.mobileLogValuePrimary}`}>{evt.host}</span>
                      </div>
                      <div className={styles.mobileLogRow}>
                        <span className={styles.mobileLogLabel}>User</span>
                        <span className={styles.mobileLogValue}>{evt.user}</span>
                      </div>
                      <div className={styles.mobileLogRow}>
                        <span className={styles.mobileLogLabel}>Source -&gt; Dest</span>
                        <span className={styles.mobileLogValue} style={{ fontFamily: 'monospace' }}>
                          {evt.sourceIp} -&gt; {evt.destinationIp}
                        </span>
                      </div>
                      <div className={styles.mobileLogRow}>
                        <span className={styles.mobileLogLabel}>Marking</span>
                        <span className={styles.mobileLogValue}>
                          {marking ? (
                            <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{marking}</span>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>—</span>
                          )}
                        </span>
                      </div>
                      <div className={styles.mobileLogMessage}>{evt.message}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TIMELINE */}
        {activeTab === 'TIMELINE' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              DETERMINISTIC INCIDENT TIMELINE
            </span>

            {scenario.events.map((evt) => (
              <GlassCard key={evt.id} style={{ borderLeft: evt.severity === 'CRITICAL' ? '4px solid var(--accent-red)' : '2px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontFamily: 'monospace', fontWeight: 700 }}>
                    {evt.timestamp}
                  </span>
                  <Badge variant={SEVERITY_BADGE_VARIANT[evt.severity]}>{evt.severity}</Badge>
                </div>
                <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2px' }}>
                  {evt.logType}: {evt.process || evt.host}
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{evt.message}</p>
              </GlassCard>
            ))}
          </div>
        )}

        {/* TAB 3: IOCS */}
        {activeTab === 'IOCS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              INDICATORS OF COMPROMISE (IOCS)
            </span>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '14px' }}>
              {scenario.indicators.map((ioc) => (
                <GlassCard key={ioc.id}>
                  <Badge variant="cyan">{ioc.type}</Badge>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'monospace', marginTop: '6px' }}>
                    {ioc.value}
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{ioc.context}</p>
                </GlassCard>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: NOTEBOOK */}
        {activeTab === 'NOTEBOOK' && (
          <GlassCard>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
              ANALYST INVESTIGATION NOTEBOOK
            </div>
            <textarea
              rows={10}
              placeholder="Record your observations, suspicious IP indicators, and correlated event timestamps..."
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

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className={styles.modalOverlay} onClick={() => setSelectedEvent(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Badge variant="cyan">{selectedEvent.logType}</Badge>
                <Badge variant={SEVERITY_BADGE_VARIANT[selectedEvent.severity]}>{selectedEvent.severity}</Badge>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Telemetry Event Details
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              <div>• <strong>Timestamp:</strong> {selectedEvent.timestamp}</div>
              <div>• <strong>Host:</strong> {selectedEvent.host}</div>
              <div>• <strong>User:</strong> {selectedEvent.user}</div>
              <div>• <strong>Source / Dest IP:</strong> {selectedEvent.sourceIp} -&gt; {selectedEvent.destinationIp}</div>
              {selectedEvent.process && <div>• <strong>Process:</strong> {selectedEvent.process}</div>}
              {selectedEvent.eventId && <div>• <strong>Windows Event ID:</strong> {selectedEvent.eventId}</div>}
            </div>

            <div style={{ background: 'var(--bg-tertiary)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', fontSize: '0.875rem', color: 'var(--text-primary)', fontFamily: 'monospace', lineHeight: 1.5 }}>
              {selectedEvent.message}
            </div>

            {/* Evidence Marking Action */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>MARK EVENT AS:</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {(['IMPORTANT', 'SUSPICIOUS', 'RELEVANT', 'NOISE'] as UserEventMarking[]).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => {
                      onToggleMarking(selectedEvent.id, cls);
                      setSelectedEvent(null);
                    }}
                    style={{
                      background: userMarkings[selectedEvent.id] === cls ? 'var(--accent-cyan)' : 'var(--bg-tertiary)',
                      color: userMarkings[selectedEvent.id] === cls ? '#000000' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-pill)',
                      padding: '4px 10px',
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
        </div>
      )}

      {/* Bottom Bar: Proceed to Verdict */}
      <GlassCard>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            Marked Events: {Object.keys(userMarkings).length} • Review notes & IOCs before submitting final verdict.
          </span>
          <Button variant="primary" size="md" onClick={onProceedToVerdict} icon={<ArrowRight size={16} />}>
            FORMULATE INCIDENT VERDICT
          </Button>
        </div>
      </GlassCard>
    </div>
  );
};
