import React from 'react';
import { Container, PageHeader } from '@/components/shared/Container';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import {
  Shield,
  Users,
  Megaphone,
  Award,
  Activity,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { AdminOverviewStats, AdminAuditLogEntry } from '@/types/admin';
import styles from './AdminView.module.css';

export interface AdminViewProps {
  stats: AdminOverviewStats;
  auditLogs: AdminAuditLogEntry[];
}

export const AdminView: React.FC<AdminViewProps> = ({ stats, auditLogs }) => {
  return (
    <Container>
      <PageHeader
        title="Admin Control Center"
        subtitle="MINDSPACE platform telemetry, security verification, announcements, and audit log foundation."
        badge={
          <Badge variant="cyan">
            <Lock size={12} style={{ marginRight: '4px' }} /> Verified Server Authorization
          </Badge>
        }
      />

      <div className={styles.adminStack}>
        <GlassCard>
          <div className={styles.heroHeader}>
            <div className={styles.heroTitle}>
              <Shield size={24} style={{ color: 'var(--accent-cyan)' }} />
              <span>Administrator Session Verified</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Badge variant="emerald">
                <CheckCircle2 size={12} style={{ marginRight: '4px' }} />
                @{stats.adminIdentity.username}
              </Badge>
            </div>
          </div>

          <p style={{ marginTop: 'var(--space-3)', fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)' }}>
            Connected to Supabase PostgreSQL database. Server authorization verified via database role check (<code>public.is_admin()</code>).
          </p>
        </GlassCard>

        {/* Telemetry Statistics Grid */}
        <div className={styles.statGrid}>
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span>Registered Accounts</span>
              <Users size={16} style={{ color: 'var(--accent-cyan)' }} />
            </div>
            <div className={styles.statValue}>{stats.totalUsersCount}</div>
            <span className={styles.statSubtext}>Active platform profiles</span>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span>Active Announcements</span>
              <Megaphone size={16} style={{ color: 'var(--accent-violet)' }} />
            </div>
            <div className={styles.statValue}>{stats.activeAnnouncementsCount}</div>
            <span className={styles.statSubtext}>Broadcast announcements</span>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span>Pending Badge Requests</span>
              <Award size={16} style={{ color: 'var(--accent-amber)' }} />
            </div>
            <div className={styles.statValue}>{stats.pendingBadgeRequestsCount}</div>
            <span className={styles.statSubtext}>Awaiting review</span>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span>Audit Log Entries</span>
              <Activity size={16} style={{ color: 'var(--accent-emerald)' }} />
            </div>
            <div className={styles.statValue}>{stats.totalAuditLogsCount}</div>
            <span className={styles.statSubtext}>Immutable security audit logs</span>
          </div>
        </div>

        {/* Security Audit Log Preview */}
        <GlassCard>
          <div className={styles.sectionTitle}>
            <Activity size={20} style={{ color: 'var(--accent-emerald)' }} />
            <span>Recent Administrative Audit Trail</span>
          </div>

          {auditLogs.length === 0 ? (
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)' }}>
              No administrative actions logged yet. Operations performed via AdminService will automatically record immutable audit events here.
            </p>
          ) : (
            <div className={styles.auditList}>
              {auditLogs.map((log) => (
                <div key={log.id} className={styles.auditItem}>
                  <span className={styles.auditAction}>{log.action}</span>
                  <span className={styles.auditTime}>
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </Container>
  );
};
