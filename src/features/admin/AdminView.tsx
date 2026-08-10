'use client';

import React, { useState, useTransition } from 'react';
import { Container, PageHeader } from '@/components/shared/Container';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import {
  Shield,
  Users,
  Megaphone,
  Award,
  Activity,
  CheckCircle2,
  Lock,
  Search,
  Plus,
  Trash2,
  Check,
  X,
  Radio,
  Sliders,
  Cpu,
  Layers,
  Database,
  RefreshCw,
  AlertTriangle,
  UserCheck,
  UserX,
  Medal,
} from 'lucide-react';
import {
  AdminOverviewStats,
  AdminAuditLogEntry,
  AdminUserListItem,
  Announcement,
  AnnouncementType,
  BadgeDefinition,
  BadgeRequest,
} from '@/types/admin';
import { EXPERIENCE_REGISTRY } from '@/services/experiences/registry';
import {
  suspendUserAction,
  reactivateUserAction,
  createAnnouncementAction,
  updateAnnouncementAction,
  toggleAnnouncementActiveAction,
  deleteAnnouncementAction,
  reviewBadgeRequestAction,
  awardBadgeAction,
  removeUserBadgeAction,
  fetchUsersAction,
  fetchAnnouncementsAction,
  fetchBadgeRequestsAction,
  fetchAuditLogsAction,
} from '@/app/(platform)/admin/actions';
import styles from './AdminView.module.css';

export interface AdminViewProps {
  stats: AdminOverviewStats;
  initialUsers: AdminUserListItem[];
  initialAnnouncements: Announcement[];
  badges: BadgeDefinition[];
  initialBadgeRequests: BadgeRequest[];
  initialAuditLogs: AdminAuditLogEntry[];
}

type TabType = 'overview' | 'users' | 'announcements' | 'badges' | 'audit' | 'control';

// Convert an ISO timestamp to a local datetime-local input value (YYYY-MM-DDTHH:mm)
function formatDateTimeLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const AdminView: React.FC<AdminViewProps> = ({
  stats,
  initialUsers,
  initialAnnouncements,
  badges,
  initialBadgeRequests,
  initialAuditLogs,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isPending, startTransition] = useTransition();

  // Users Tab State
  const [users, setUsers] = useState<AdminUserListItem[]>(initialUsers);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Announcement Form State
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [editingAnnouncementId, setEditingAnnouncementId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [newType, setNewType] = useState<AnnouncementType>('info');
  const [newIsActive, setNewIsActive] = useState(true);
  const [newStartsAt, setNewStartsAt] = useState('');
  const [newExpiresAt, setNewExpiresAt] = useState('');

  // Badge Requests State
  const [badgeRequests, setBadgeRequests] = useState<BadgeRequest[]>(initialBadgeRequests);
  const [awardUserId, setAwardUserId] = useState('');
  const [awardBadgeId, setAwardBadgeId] = useState('');
  const [awardNote, setAwardNote] = useState('');

  // Currently selected award target (derived from awardUserId)
  const selectedUser = users.find((u) => u.id === awardUserId) || null;

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>(initialAuditLogs);
  const [auditFilter, setAuditFilter] = useState('');

  // Filter Users locally
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.displayName.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Filter Audit Logs locally
  const filteredAuditLogs = auditLogs.filter(
    (log) =>
      log.action.toLowerCase().includes(auditFilter.toLowerCase()) ||
      (log.targetType && log.targetType.toLowerCase().includes(auditFilter.toLowerCase()))
  );

  // User Suspension Handler
  const handleSuspendUser = (userId: string) => {
    if (!window.confirm('Are you sure you want to suspend this user account?')) return;
    startTransition(async () => {
      const res = await suspendUserAction(userId, 'Suspended by admin via Control Room');
      if (res.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, status: 'suspended' } : u))
        );
      }
    });
  };

  // User Reactivation Handler
  const handleReactivateUser = (userId: string) => {
    startTransition(async () => {
      const res = await reactivateUserAction(userId);
      if (res.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, status: 'active' } : u))
        );
      }
    });
  };

  // Create Announcement Handler (create or update in edit mode)
  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMessage.trim()) return;

    startTransition(async () => {
      if (editingAnnouncementId) {
        const res = await updateAnnouncementAction(editingAnnouncementId, {
          title: newTitle.trim(),
          message: newMessage.trim(),
          type: newType,
          isActive: newIsActive,
          startsAt: newStartsAt || undefined,
          expiresAt: newExpiresAt || undefined,
        });
        if (res.success) {
          setAnnouncements((prev) =>
            prev.map((a) =>
              a.id === editingAnnouncementId
                ? {
                    ...a,
                    title: newTitle.trim(),
                    message: newMessage.trim(),
                    type: newType,
                    isActive: newIsActive,
                    startsAt: newStartsAt || undefined,
                    expiresAt: newExpiresAt || undefined,
                  }
                : a
            )
          );
          setEditingAnnouncementId(null);
          setNewTitle('');
          setNewMessage('');
          setNewType('info');
          setNewIsActive(true);
          setNewStartsAt('');
          setNewExpiresAt('');
        }
        return;
      }

      const res = await createAnnouncementAction({
        title: newTitle.trim(),
        message: newMessage.trim(),
        type: newType,
        isActive: newIsActive,
        startsAt: newStartsAt || undefined,
        expiresAt: newExpiresAt || undefined,
      });

      if (res.success && res.data) {
        setAnnouncements((prev) => [res.data!, ...prev]);
        setNewTitle('');
        setNewMessage('');
      }
    });
  };

  // Populate announcement form with existing announcement for editing
  const handleStartEditAnnouncement = (a: Announcement) => {
    setEditingAnnouncementId(a.id);
    setNewTitle(a.title);
    setNewMessage(a.message);
    setNewType(a.type);
    setNewIsActive(a.isActive);
    setNewStartsAt(a.startsAt ? formatDateTimeLocal(a.startsAt) : '');
    setNewExpiresAt(a.expiresAt ? formatDateTimeLocal(a.expiresAt) : '');
  };

  const handleCancelEditAnnouncement = () => {
    setEditingAnnouncementId(null);
    setNewTitle('');
    setNewMessage('');
    setNewType('info');
    setNewIsActive(true);
    setNewStartsAt('');
    setNewExpiresAt('');
  };

  // Toggle Announcement Active Handler
  const handleToggleAnnouncementActive = (id: string, currentActive: boolean) => {
    startTransition(async () => {
      const res = await toggleAnnouncementActiveAction(id, !currentActive);
      if (res.success) {
        setAnnouncements((prev) =>
          prev.map((a) => (a.id === id ? { ...a, isActive: !currentActive } : a))
        );
      }
    });
  };

  // Delete Announcement Handler
  const handleDeleteAnnouncement = (id: string) => {
    if (!window.confirm('Delete this announcement permanently?')) return;
    startTransition(async () => {
      const res = await deleteAnnouncementAction(id);
      if (res.success) {
        setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      }
    });
  };

  // Review Badge Request Handler
  const handleReviewBadgeRequest = (requestId: string, status: 'approved' | 'rejected') => {
    startTransition(async () => {
      const res = await reviewBadgeRequestAction(requestId, status);
      if (res.success) {
        setBadgeRequests((prev) =>
          prev.map((req) => (req.id === requestId ? { ...req, status } : req))
        );
      }
    });
  };

  // Direct Award Badge Handler
  const handleAwardBadge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!awardUserId || !awardBadgeId) return;

    startTransition(async () => {
      const res = await awardBadgeAction(
        awardUserId,
        awardBadgeId,
        awardNote.trim() || 'Awarded directly by admin'
      );
      if (res.success) {
        setAwardBadgeId('');
        setAwardNote('');
        const refreshed = await fetchUsersAction();
        if (refreshed.users.length > 0) {
          setUsers(refreshed.users);
        }
      }
    });
  };

  // Remove awarded badge from the currently selected user
  const handleRemoveUserBadge = (userBadgeId: string, badgeName: string) => {
    if (!window.confirm(`Remove the "${badgeName}" badge from this user?`)) return;
    startTransition(async () => {
      const res = await removeUserBadgeAction(userBadgeId);
      if (res.success) {
        const refreshed = await fetchUsersAction();
        if (refreshed.users.length > 0) {
          setUsers(refreshed.users);
        }
      }
    });
  };

  // Refresh Handlers (server-synced re-fetch)
  const handleRefreshUsers = () => {
    startTransition(async () => {
      const res = await fetchUsersAction();
      if (res.users.length > 0) {
        setUsers(res.users);
      }
    });
  };

  const handleRefreshAnnouncements = () => {
    startTransition(async () => {
      const res = await fetchAnnouncementsAction();
      if (res.announcements.length > 0) setAnnouncements(res.announcements);
    });
  };

  const handleRefreshBadgeRequests = () => {
    startTransition(async () => {
      const res = await fetchBadgeRequestsAction();
      if (res.requests.length > 0) setBadgeRequests(res.requests);
    });
  };

  const handleRefreshAuditLogs = () => {
    startTransition(async () => {
      const res = await fetchAuditLogsAction(50);
      if (res.logs.length > 0) setAuditLogs(res.logs);
    });
  };

  return (
    <Container>
      <PageHeader
        title="Admin Control Room"
        subtitle="MINDSPACE platform telemetry, security verification, announcements, and audit control center."
        badge={
          <Badge variant="cyan">
            <Lock size={12} style={{ marginRight: '4px' }} /> Verified Server Boundary
          </Badge>
        }
      />

      <div className={styles.adminStack}>
        {/* Navigation Tab Bar */}
        <div className={styles.tabBar} role="tablist">
          <button
            className={`${styles.tabButton} ${activeTab === 'overview' ? styles.activeTabButton : ''}`}
            onClick={() => setActiveTab('overview')}
            role="tab"
            aria-selected={activeTab === 'overview'}
          >
            <Shield size={16} /> Overview
          </button>

          <button
            className={`${styles.tabButton} ${activeTab === 'users' ? styles.activeTabButton : ''}`}
            onClick={() => setActiveTab('users')}
            role="tab"
            aria-selected={activeTab === 'users'}
          >
            <Users size={16} /> Users ({users.length})
          </button>

          <button
            className={`${styles.tabButton} ${activeTab === 'announcements' ? styles.activeTabButton : ''}`}
            onClick={() => setActiveTab('announcements')}
            role="tab"
            aria-selected={activeTab === 'announcements'}
          >
            <Megaphone size={16} /> Announcements ({announcements.length})
          </button>

          <button
            className={`${styles.tabButton} ${activeTab === 'badges' ? styles.activeTabButton : ''}`}
            onClick={() => setActiveTab('badges')}
            role="tab"
            aria-selected={activeTab === 'badges'}
          >
            <Award size={16} /> Badges ({badges.length})
          </button>

          <button
            className={`${styles.tabButton} ${activeTab === 'audit' ? styles.activeTabButton : ''}`}
            onClick={() => setActiveTab('audit')}
            role="tab"
            aria-selected={activeTab === 'audit'}
          >
            <Activity size={16} /> Audit Stream
          </button>

          <button
            className={`${styles.tabButton} ${activeTab === 'control' ? styles.activeTabButton : ''}`}
            onClick={() => setActiveTab('control')}
            role="tab"
            aria-selected={activeTab === 'control'}
          >
            <Sliders size={16} /> Control Room
          </button>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <>
            <GlassCard className={styles.heroCard}>
              <div className={styles.heroHeader}>
               <div className={styles.heroTitle}>
                  <Shield size={22} style={{ color: 'var(--accent-cyan)' }} />
                  <span>Administrator Session Verified</span>
                </div>

                <div className={styles.heroBadges}>
                  <Badge variant="emerald">
                    <CheckCircle2 size={12} style={{ marginRight: '4px' }} />
                    @{stats.adminIdentity.username}
                  </Badge>
                  <Badge variant="amber">Admin Core Verified</Badge>
                </div>
               </div>

               <p className={styles.heroSubtext}>
                Connected to Supabase PostgreSQL database. Authorization derived from database role check (<code>public.is_admin()</code>).
              </p>
            </GlassCard>

            {/* Telemetry Stats Grid */}
            <div className={styles.statGrid}>
               <div className={styles.statCard}>
                 <div className={styles.statHeader}>
                   <span>Total Users</span>
                   <Users size={16} style={{ color: 'var(--accent-cyan)' }} />
                 </div>
                 <div className={styles.statValue}>{stats.totalUsersCount}</div>
                 <span className={styles.statSubtext}>All accounts</span>
               </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span>Active Users</span>
                  <UserCheck size={16} style={{ color: 'var(--accent-emerald)' }} />
                </div>
                <div className={styles.statValue}>{stats.activeUsersCount}</div>
                <span className={styles.statSubtext}>Accounts in active status</span>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span>Suspended Users</span>
                  <UserX size={16} style={{ color: 'var(--accent-rose)' }} />
                </div>
                <div className={styles.statValue}>{stats.suspendedUsersCount}</div>
                <span className={styles.statSubtext}>Accounts with suspended status</span>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span>Active Announcements</span>
                  <Megaphone size={16} style={{ color: 'var(--accent-violet)' }} />
                </div>
                <div className={styles.statValue}>{stats.activeAnnouncementsCount}</div>
                <span className={styles.statSubtext}>Live broad broadcasts</span>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span>Pending Badge Queue</span>
                  <Award size={16} style={{ color: 'var(--accent-amber)' }} />
                </div>
                <div className={styles.statValue}>{stats.pendingBadgeRequestsCount}</div>
                <span className={styles.statSubtext}>Badge applications review</span>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span>Badges Awarded</span>
                  <Medal size={16} style={{ color: 'var(--accent-amber)' }} />
                </div>
                <div className={styles.statValue}>{stats.awardedBadgesCount}</div>
                <span className={styles.statSubtext}>Badges issued to users</span>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span>Immutable Audit Log</span>
                  <Activity size={16} style={{ color: 'var(--accent-emerald)' }} />
                </div>
                <div className={styles.statValue}>{stats.totalAuditLogsCount}</div>
                <span className={styles.statSubtext}>Recorded security events</span>
              </div>
            </div>

            {/* System Operational Indicators */}
            <GlassCard>
              <div className={styles.sectionTitle}>
                <Radio size={20} style={{ color: 'var(--accent-cyan)' }} />
                <span>System Operational Telemetry</span>
              </div>

              <div className={styles.telemetryGrid}>
                <div className={styles.telemetryCard}>
                  <div className={styles.telemetryIcon}>
                    <Database size={16} style={{ color: 'var(--accent-cyan)' }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>PostgreSQL Database</div>
                    <div style={{ color: 'var(--accent-emerald)', fontSize: '11px' }}>● Live — stats loaded via RPC + RLS</div>
                  </div>
                </div>

                <div className={styles.telemetryCard}>
                  <div className={styles.telemetryIcon}>
                    <Lock size={16} style={{ color: 'var(--accent-violet)' }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Supabase SSR Auth</div>
                    <div style={{ color: 'var(--accent-emerald)', fontSize: '11px' }}>● Verified admin session</div>
                  </div>
                </div>

                <div className={styles.telemetryCard}>
                  <div className={styles.telemetryIcon}>
                    <Cpu size={16} style={{ color: 'var(--accent-amber)' }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Gemini AI Proxy</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Server route · 30s timeout guard</div>
                  </div>
                </div>

                <div className={styles.telemetryCard}>
                  <div className={styles.telemetryIcon}>
                    <Layers size={16} style={{ color: 'var(--accent-emerald)' }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Experience Registry</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{EXPERIENCE_REGISTRY.length} Modules Registered</div>
                  </div>
                </div>
              </div>
            </GlassCard>
          </>
        )}

        {/* TAB 2: USERS DIRECTORY */}
        {activeTab === 'users' && (
          <GlassCard>
            <div className={styles.sectionHeaderRow}>
              <div className={styles.sectionTitle}>
                <Users size={20} style={{ color: 'var(--accent-cyan)' }} />
                <span>User Account Directory ({filteredUsers.length})</span>
              </div>
              <button
                type="button"
                onClick={handleRefreshUsers}
                disabled={isPending}
                className={`${styles.btnSm} ${styles.btnGhost}`}
                title="Refresh user directory"
              >
                <RefreshCw size={12} style={{ marginRight: '4px' }} /> Refresh
              </button>
            </div>

            <div className={styles.filterRow}>
              <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                <Search size={14} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }} />
                 <label htmlFor="user-search" className={styles.visuallyHiddenLabel}>
                   Search users
                 </label>
                 <input
                   id="user-search"
                   type="text"
                   placeholder="Search by username or display name..."
                   value={userSearch}
                   onChange={(e) => setUserSearch(e.target.value)}
                   className={styles.searchInput}
                   style={{ paddingLeft: '32px' }}
                 />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className={styles.selectInput}
              >
                <option value="all">All Roles</option>
                <option value="user">User</option>
                <option value="admin">Administrator</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={styles.selectInput}
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>

            <div className={styles.userGrid}>
              {filteredUsers.map((user) => (
                <div key={user.id} className={styles.userCard}>
                  <div className={styles.userInfo}>
                    <div className={styles.avatar}>
                      {user.displayName.charAt(0).toUpperCase()}
                    </div>
                    <div className={styles.userDetails}>
                      <span className={styles.userName}>{user.displayName}</span>
                      <span className={styles.userHandle}>@{user.username}</span>
                    </div>
                  </div>

                  <div className={styles.userMeta}>
                    <Badge variant={user.role === 'admin' ? 'amber' : 'muted'}>{user.role}</Badge>
                    <Badge variant={user.status === 'active' ? 'emerald' : 'rose'}>{user.status}</Badge>
                    <span title={`${user.badgeCount} badge${user.badgeCount === 1 ? '' : 's'} awarded`}>
                      {user.badgeCount} Badges
                    </span>
                    <span className={styles.joinDate}>
                      Joined {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className={styles.actionButtonRow}>
                    {user.status === 'active' ? (
                      <button
                        type="button"
                        disabled={isPending || user.role === 'admin'}
                        onClick={() => handleSuspendUser(user.id)}
                        className={`${styles.btnSm} ${styles.btnDanger}`}
                      >
                        <UserX size={12} style={{ marginRight: '4px' }} /> Suspend
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleReactivateUser(user.id)}
                        className={`${styles.btnSm} ${styles.btnSuccess}`}
                      >
                        <UserCheck size={12} style={{ marginRight: '4px' }} /> Reactivate
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        )}

        {/* TAB 3: ANNOUNCEMENTS CENTER */}
        {activeTab === 'announcements' && (
          <>
            <form onSubmit={handleCreateAnnouncement} className={styles.formCard}>
              <div className={styles.formHeaderRow}>
                <div className={styles.sectionTitle}>
                  {editingAnnouncementId ? (
                    <RefreshCw size={20} style={{ color: 'var(--accent-violet)' }} />
                  ) : (
                    <Plus size={20} style={{ color: 'var(--accent-violet)' }} />
                  )}
                  <span>{editingAnnouncementId ? 'Edit Platform Announcement' : 'Create Platform Announcement'}</span>
                </div>
                {editingAnnouncementId && (
                  <button type="button" onClick={handleCancelEditAnnouncement} className={`${styles.btnSm} ${styles.btnGhost}`}>
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Title</label>
                  <input
                    type="text"
                    placeholder="e.g. System Maintenance Notice"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Broadcast Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as AnnouncementType)}
                    className={styles.formInput}
                  >
                    <option value="info">Info</option>
                    <option value="success">Success</option>
                    <option value="warning">Warning</option>
                    <option value="important">Important</option>
                  </select>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Announcement Message</label>
                <textarea
                  rows={3}
                  placeholder="Enter details of the announcement..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  required
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Starts At (Optional)</label>
                  <input
                    type="datetime-local"
                    value={newStartsAt}
                    onChange={(e) => setNewStartsAt(e.target.value)}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Expires At (Optional)</label>
                  <input
                    type="datetime-local"
                    value={newExpiresAt}
                    onChange={(e) => setNewExpiresAt(e.target.value)}
                    className={styles.formInput}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'var(--space-2)', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px' }}>
                  <input
                    type="checkbox"
                    checked={newIsActive}
                    onChange={(e) => setNewIsActive(e.target.checked)}
                  />
                  <span>Activate immediately upon publishing</span>
                </label>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  {editingAnnouncementId && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleCancelEditAnnouncement}
                      disabled={isPending}
                    >
                      Cancel
                    </Button>
                  )}
                  <Button type="submit" variant="primary" disabled={isPending}>
                    {editingAnnouncementId ? 'Save Changes' : 'Publish Announcement'}
                  </Button>
                </div>
              </div>

              {/* Live announcement preview */}
              {newTitle.trim() && (
                <div className={styles.previewCard}>
                  <div className={styles.previewLabel}>Live Preview</div>
                  <div className={styles.previewBody}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{newTitle.trim()}</span>
                      <Badge variant={newType === 'important' ? 'rose' : newType === 'warning' ? 'amber' : 'cyan'}>
                        {newType}
                      </Badge>
                      <Badge variant={newIsActive ? 'emerald' : 'muted'}>
                        {newIsActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    {newMessage.trim() && (
                      <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {newMessage.trim()}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </form>

            <GlassCard>
              <div className={styles.sectionHeaderRow}>
                <div className={styles.sectionTitle}>
                  <Megaphone size={20} style={{ color: 'var(--accent-violet)' }} />
                  <span>Existing Broadcast Announcements ({announcements.length})</span>
                </div>
                <button
                  type="button"
                  onClick={handleRefreshAnnouncements}
                  disabled={isPending}
                  className={`${styles.btnSm} ${styles.btnGhost}`}
                  title="Refresh announcements"
                >
                  <RefreshCw size={12} style={{ marginRight: '4px' }} /> Refresh
                </button>
              </div>

              <div className={styles.announcementList}>
                {announcements.map((a) => (
                  <div key={a.id} className={styles.announcementCard}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{a.title}</span>
                        <Badge variant={a.type === 'important' ? 'rose' : a.type === 'warning' ? 'amber' : 'cyan'}>
                          {a.type}
                        </Badge>
                        <Badge variant={a.isActive ? 'emerald' : 'muted'}>
                          {a.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>{a.message}</p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => handleStartEditAnnouncement(a)}
                        disabled={isPending}
                        className={`${styles.btnSm} ${styles.btnGhost}`}
                        title="Edit announcement"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleAnnouncementActive(a.id, a.isActive)}
                        disabled={isPending}
                        className={`${styles.btnSm} ${a.isActive ? styles.btnDanger : styles.btnSuccess}`}
                      >
                        {a.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAnnouncement(a.id)}
                        disabled={isPending}
                        className={`${styles.btnSm} ${styles.btnDanger}`}
                        title="Delete announcement"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </>
        )}

        {/* TAB 4: BADGE LABORATORY */}
        {activeTab === 'badges' && (
          <>
            <GlassCard>
              <div className={styles.sectionTitle}>
                <Award size={20} style={{ color: 'var(--accent-amber)' }} />
                <span>Platform Badge Registry ({badges.length})</span>
              </div>

              <div className={styles.badgeGrid}>
                {badges.map((badge) => {
                  const isAdminBadge = badge.rarity === 'admin';
                  return (
                    <div
                      key={badge.id}
                      className={`${styles.badgeCard} ${isAdminBadge ? styles.adminCoreBadgeCard : ''}`}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                        <Badge variant={badge.visualVariant}>{badge.rarity}</Badge>
                        {isAdminBadge && <Badge variant="gold_shimmer">Exclusive Admin</Badge>}
                      </div>

                      <div style={{ fontWeight: 700, fontSize: 'var(--font-size-md)', color: 'var(--text-primary)' }}>
                        {badge.name}
                      </div>

                      <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                        {badge.description}
                      </p>

                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 'auto' }}>
                        Slug: <code>{badge.slug}</code>
                      </div>
                    </div>
                  );
                })}
              </div>
            </GlassCard>

            {/* Pending Badge Applications Queue */}
            <GlassCard style={{ marginTop: 'var(--space-6)' }}>
              <div className={styles.sectionHeaderRow}>
                <div className={styles.sectionTitle}>
                  <Award size={20} style={{ color: 'var(--accent-cyan)' }} />
                  <span>User Badge Application Queue ({badgeRequests.filter((r) => r.status === 'pending').length} Pending)</span>
                </div>
                <button
                  type="button"
                  onClick={handleRefreshBadgeRequests}
                  disabled={isPending}
                  className={`${styles.btnSm} ${styles.btnGhost}`}
                  title="Refresh badge requests"
                >
                  <RefreshCw size={12} style={{ marginRight: '4px' }} /> Refresh
                </button>
              </div>

              <div className={styles.requestList}>
                {badgeRequests.filter((r) => r.status === 'pending').length === 0 ? (
                  <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                    No pending badge requests currently in queue.
                  </p>
                ) : (
                  badgeRequests
                    .filter((r) => r.status === 'pending')
                    .map((req) => (
                      <div key={req.id} className={styles.requestCard}>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                            @{req.userUsername} requested <strong>{req.badgeName}</strong>
                          </div>
                          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: '2px' }}>
                            Reason: &ldquo;{req.reason}&rdquo;
                          </p>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => handleReviewBadgeRequest(req.id, 'approved')}
                            className={`${styles.btnSm} ${styles.btnSuccess}`}
                          >
                            <Check size={12} style={{ marginRight: '4px' }} /> Approve
                          </button>

                          <button
                            type="button"
                            onClick={() => handleReviewBadgeRequest(req.id, 'rejected')}
                            className={`${styles.btnSm} ${styles.btnDanger}`}
                          >
                            <X size={12} style={{ marginRight: '4px' }} /> Reject
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </GlassCard>

            {/* Direct Badge Award Console */}
            <GlassCard style={{ marginTop: 'var(--space-6)' }}>
              <div className={styles.sectionTitle}>
                <Award size={20} style={{ color: 'var(--accent-amber)' }} />
                <span>Direct Badge Award Console</span>
              </div>

              <div className={styles.noticeStrip}>
                <AlertTriangle size={14} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />
                <span>
                  Admin Core is an exclusive administrator badge. It cannot be requested through the normal
                  user workflow — it is only assignable from this administrator-controlled panel.
                </span>
              </div>

              <form onSubmit={handleAwardBadge} className={styles.awardForm}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Recipient User</label>
                    <select
                      value={awardUserId}
                      onChange={(e) => setAwardUserId(e.target.value)}
                      className={styles.formInput}
                      required
                    >
                      <option value="">Select user...</option>
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          @{u.username} — {u.displayName} ({u.badgeCount} badges)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Badge to Award</label>
                    <select
                      value={awardBadgeId}
                      onChange={(e) => setAwardBadgeId(e.target.value)}
                      className={styles.formInput}
                      required
                    >
                      <option value="">Select badge...</option>
                      {badges.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                          {b.rarity === 'admin' ? ' (Exclusive)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Award Note (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Recognized for contribution"
                      value={awardNote}
                      onChange={(e) => setAwardNote(e.target.value)}
                      className={styles.formInput}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-3)' }}>
                  <Button type="submit" variant="primary" disabled={isPending}>
                    Award Badge
                  </Button>
                </div>
              </form>

              {selectedUser && (
                <div className={styles.heldBadgesSection}>
                  <div className={styles.heldBadgesTitle}>
                    Badges currently held by @{selectedUser.username} ({selectedUser.badgeCount})
                  </div>
                  {selectedUser.badges.length === 0 ? (
                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                      This user holds no badges yet.
                    </p>
                  ) : (
                    <div className={styles.heldBadgeList}>
                      {selectedUser.badges.map((ub) => (
                        <div key={ub.id} className={styles.heldBadgeItem}>
                          <Badge variant={ub.badge?.visualVariant ?? 'muted'}>
                            {ub.badge?.name ?? 'Badge'}
                          </Badge>
                          <button
                            type="button"
                            onClick={() => handleRemoveUserBadge(ub.id, ub.badge?.name ?? 'badge')}
                            disabled={isPending}
                            className={`${styles.btnSm} ${styles.btnDanger}`}
                            title="Remove badge from user"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </GlassCard>
          </>
        )}

        {/* TAB 5: AUDIT STREAM */}
        {activeTab === 'audit' && (
          <GlassCard>
            <div className={styles.sectionHeaderRow}>
              <div className={styles.sectionTitle}>
                <Activity size={20} style={{ color: 'var(--accent-emerald)' }} />
                <span>Immutable Administrative Audit Stream ({filteredAuditLogs.length})</span>
              </div>
              <button
                type="button"
                onClick={handleRefreshAuditLogs}
                disabled={isPending}
                className={`${styles.btnSm} ${styles.btnGhost}`}
                title="Refresh audit stream"
              >
                <RefreshCw size={12} style={{ marginRight: '4px' }} /> Refresh
              </button>
            </div>

            <div className={styles.filterRow}>
              <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                <Search size={14} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Filter audit events by action..."
                  value={auditFilter}
                  onChange={(e) => setAuditFilter(e.target.value)}
                  className={styles.searchInput}
                  style={{ paddingLeft: '32px' }}
                />
              </div>
            </div>

            <div className={styles.auditList}>
              {filteredAuditLogs.map((log) => (
                <div key={log.id} className={styles.auditItem}>
                  <div>
                    <span className={styles.auditAction}>{log.action}</span>
                    <span style={{ marginLeft: '8px', color: 'var(--text-muted)' }}>
                      by @{log.adminUsername || 'admin'}
                    </span>
                    {log.targetType && (
                      <span style={{ marginLeft: '8px', color: 'var(--text-muted)' }}>
                        target: {log.targetType} ({log.targetId?.slice(0, 8)})
                      </span>
                    )}
                  </div>

                  <span className={styles.auditTime}>
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        )}

        {/* TAB 6: CONTROL ROOM & EXPERIENCE REGISTRY */}
        {activeTab === 'control' && (
          <GlassCard>
            <div className={styles.sectionTitle}>
              <Sliders size={20} style={{ color: 'var(--accent-cyan)' }} />
              <span>Registered Experience Showcase ({EXPERIENCE_REGISTRY.length} Modules)</span>
            </div>

            <div className={styles.registryGrid}>
              {EXPERIENCE_REGISTRY.map((exp) => (
                <div key={exp.id} className={styles.registryCard}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Badge variant="cyan">{exp.domain}</Badge>
                    <Badge variant={exp.status === 'available' ? 'emerald' : 'muted'}>{exp.status}</Badge>
                  </div>

                  <div className={styles.registryTitle}>{exp.title}</div>
                  <div className={styles.registrySub}>{exp.shortDescription}</div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 'auto', fontSize: '11px', color: 'var(--text-muted)' }}>
                    <span>{exp.requiresAi ? 'AI Engine' : 'Deterministic'}</span>
                    <span>• {exp.difficulty}</span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        )}
      </div>
    </Container>
  );
};
