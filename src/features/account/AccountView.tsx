'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Container, PageHeader } from '@/components/shared/Container';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import {
  Shield,
  CheckCircle2,
  LogOut,
  Save,
  Award,
  Users,
  MessageSquare,
  Bookmark,
  AlertCircle,
  Mail,
  Calendar,
  Cloud,
  HardDrive,
  KeyRound,
  Fingerprint,
  UserRound,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { authService } from '@/services/auth/authService';
import { createClient } from '@/lib/supabase/client';
import { historyService } from '@/services/history/historyService';
import { cloudHistoryService } from '@/services/history/cloudHistoryService';
import { UserProfile, UserAccountStatus } from '@/types/user';
import { BadgeDefinition } from '@/types/admin';
import { translateAuthError } from '@/features/auth/errors';
import styles from './Account.module.css';

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

interface AwardedBadge {
  id: string;
  awardedAt?: string;
  note?: string;
  badge: BadgeDefinition;
}

export const AccountView: React.FC = () => {
  const router = useRouter();

  const [user, setUser] = useState<{ id: string; email: string; created_at?: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [joinedAt, setJoinedAt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Edit form state
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bio, setBio] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Real persistence statistics
  const [cloudCount, setCloudCount] = useState<number | null>(null);
  const [localCount, setLocalCount] = useState<number>(0);
  const [awardedBadges, setAwardedBadges] = useState<AwardedBadge[]>([]);
  const [passwordLinkSent, setPasswordLinkSent] = useState(false);

  const usernameValid = !username || USERNAME_PATTERN.test(username.trim());

  const dirty =
    user !== null &&
    (username.trim().toLowerCase() !== (profile?.username ?? '') ||
      displayName.trim() !== (profile?.displayName ?? '') ||
      avatarUrl.trim() !== (profile?.avatarUrl ?? '') ||
      bio.trim() !== (profile?.bio ?? ''));

  const loadAccountData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const supabase = createClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();

      const localEntries = historyService.getLocalHistory();
      setLocalCount(localEntries.length);

      if (authUser) {
        setUser({ id: authUser.id, email: authUser.email || '', created_at: authUser.created_at });
        const userProfile = await authService.fetchProfile(authUser.id);
        if (userProfile) {
          setProfile(userProfile);
          setUsername(userProfile.username || '');
          setDisplayName(userProfile.displayName || '');
          setAvatarUrl(userProfile.avatarUrl || '');
          setBio(userProfile.bio || '');
          setJoinedAt(userProfile.createdAt || authUser.created_at || null);
        } else {
          setJoinedAt(authUser.created_at || null);
        }

        const cloud = await cloudHistoryService.fetchCloudSessions();
        setCloudCount(cloud.length);

        const { data: badgeRows } = (await supabase
          .from('user_badges')
          .select('id, awarded_at, note, badge:badges(*)')
          .eq('user_id', authUser.id)) as unknown as {
          data: Array<{
            id: string;
            awarded_at?: string;
            note?: string;
            badge: BadgeDefinition;
          }> | null;
        };

        if (badgeRows && Array.isArray(badgeRows)) {
          setAwardedBadges(
            badgeRows.map((row) => ({
              id: row.id,
              awardedAt: row.awarded_at,
              note: row.note,
              badge: row.badge,
            }))
          );
        }
      } else {
        setUser(null);
        setProfile(null);
        setCloudCount(null);
      }
    } catch {
      setErrorMsg('Failed to load your identity data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  // Warn before leaving with unsaved profile changes
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanUsername = username.trim().toLowerCase();
    if (!USERNAME_PATTERN.test(cleanUsername)) {
      setErrorMsg('Username must be 3-20 characters long and contain only letters, numbers, and underscores.');
      return;
    }

    setIsSaving(true);

    try {
      const supabase = createClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();

      if (!authUser) {
        setErrorMsg('You need to be signed in to edit your identity.');
        setIsSaving(false);
        return;
      }

      // Update allowed profile fields only (id = user.id enforced by RLS)
      const { error } = await supabase
        .from('profiles')
        .update({
          username: cleanUsername,
          display_name: displayName.trim(),
          avatar_url: avatarUrl.trim(),
          bio: bio.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', authUser.id);

      if (error) {
        setErrorMsg(translateAuthError(error.message, 'Failed to update profile. Please try again.'));
      } else {
        setSuccessMsg('Your identity has been updated.');
        if (profile) {
          setProfile({
            ...profile,
            username: cleanUsername,
            displayName: displayName.trim(),
            avatarUrl: avatarUrl.trim(),
            bio: bio.trim(),
          });
        }
      }
    } catch {
      setErrorMsg('An unexpected error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    await authService.signOut();
    router.push('/login');
    router.refresh();
  };

  const handleRequestPasswordLink = async () => {
    if (!user?.email) return;
    setPasswordLinkSent(false);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        setErrorMsg(translateAuthError(error.message, 'Unable to send a password change link.'));
      } else {
        setPasswordLinkSent(true);
      }
    } catch {
      setErrorMsg('Unable to send a password change link.');
    }
  };

  const getInitials = (name: string) => {
    if (!name) return 'MS';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const isAdmin = profile?.role === 'admin';
  const accountStatus: UserAccountStatus | undefined = profile?.status;
  const joinedText = joinedAt
    ? new Date(joinedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : null;

  return (
    <Container>
      <PageHeader
        title={isLoading ? 'Account' : isAdmin ? 'Administrator Identity' : 'Your MINDSPACE Identity'}
        subtitle="Your personal identity layer — profile, account security, cloud persistence, and verified milestones."
        badge={
          profile ? (
            isAdmin ? (
              <Badge variant="gold_shimmer">Admin</Badge>
            ) : (
              <Badge variant="emerald">Researcher</Badge>
            )
          ) : undefined
        }
      />

      <div className={styles.accountStack}>
        {isLoading ? (
          <GlassCard>
            <div className={styles.loadingState}>
              <Fingerprint size={28} style={{ color: 'var(--accent-cyan)' }} aria-hidden="true" />
              <span>Loading your identity...</span>
            </div>
          </GlassCard>
        ) : (
          <>
            {/* IDENTITY HERO */}
            <GlassCard>
              {user && profile ? (
                <div className={styles.identityHero}>
                  <div className={`${styles.identityAvatar} ${isAdmin ? styles.avatarAdmin : ''}`}>
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatarUrl} alt={displayName || username || 'Profile avatar'} />
                    ) : (
                      getInitials(displayName || username || 'MS')
                    )}
                  </div>

                  <div className={styles.identityInfo}>
                    <h2 className={styles.identityName}>
                      {displayName || username || 'MINDSPACE Researcher'}
                    </h2>
                    <span className={styles.identityHandle}>@{username || 'researcher'}</span>

                    <div className={styles.identityBadges}>
                      {isAdmin ? (
                        <>
                          <Badge variant="gold_shimmer">
                            <Shield size={12} style={{ marginRight: '4px' }} />
                            ADMIN
                          </Badge>
                          <Badge variant="amber">MINDSPACE Administrator</Badge>
                        </>
                      ) : (
                        <Badge variant="emerald">
                          <Shield size={12} style={{ marginRight: '4px' }} />
                          Researcher
                        </Badge>
                      )}
                      {accountStatus === 'active' && (
                        <Badge variant="muted">
                          <CheckCircle2 size={12} style={{ marginRight: '4px' }} />
                          Account Active
                        </Badge>
                      )}
                      {accountStatus === 'suspended' && <Badge variant="rose">Suspended</Badge>}
                    </div>

                    <div className={styles.identityMeta}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Mail size={12} aria-hidden="true" /> {user.email}
                      </span>
                      {joinedText && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <Calendar size={12} aria-hidden="true" /> Joined {joinedText}
                        </span>
                      )}
                    </div>

                    <span className={styles.identityNote}>
                      Account &amp; Profile live in the same space — you are viewing the single MINDSPACE identity.
                    </span>
                  </div>
                </div>
              ) : (
                <div className={styles.guestHero}>
                  <div className={styles.identityAvatar}>
                    <UserRound size={34} aria-hidden="true" />
                  </div>
                  <div className={styles.guestHeroInfo}>
                    <h2 className={styles.identityName}>Guest Identity</h2>
                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                      You&apos;re exploring MINDSPACE without an account. Your sessions stay on this device.
                      Create an identity to keep your trajectories, milestones, and settings with you everywhere.
                    </p>
                  </div>
                  <div className={styles.guestActions}>
                    <Link href="/signup" className={`${styles.guestActionBtn} ${styles.guestActionPrimary}`}>
                      <Sparkles size={15} aria-hidden="true" /> Create Account
                    </Link>
                    <Link href="/login" className={`${styles.guestActionBtn} ${styles.guestActionSecondary}`}>
                      Sign In
                    </Link>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className={styles.errorBanner} role="alert" aria-live="assertive">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className={styles.successBanner} role="status" aria-live="polite">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>{successMsg}</span>
                </div>
              )}

              {user && profile && (
                <form onSubmit={handleSaveProfile} className={styles.formGrid}>
                  <div>
                    <label htmlFor="edit-username" className={styles.label}>
                      Username *
                    </label>
                    <input
                      id="edit-username"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className={styles.input}
                      disabled={isSaving}
                      aria-invalid={!usernameValid}
                      aria-describedby="edit-username-hint"
                    />
                    <span id="edit-username-hint" className={styles.fieldHint}>
                      {usernameValid
                        ? 'Your public handle — 3-20 characters, letters, numbers, underscores.'
                        : '3-20 characters. Letters, numbers, and underscores only.'}
                    </span>
                  </div>

                  <div>
                    <label htmlFor="edit-display-name" className={styles.label}>
                      Display Name
                    </label>
                    <input
                      id="edit-display-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className={styles.input}
                      disabled={isSaving}
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-email" className={styles.label}>
                      Email Address <span className={styles.labelHint}>(read-only)</span>
                    </label>
                    <input
                      id="edit-email"
                      type="email"
                      readOnly
                      value={user.email}
                      className={`${styles.input} ${styles.readOnlyInput}`}
                    />
                    <span className={styles.fieldHint}>
                      Your authentication email cannot be changed here.
                    </span>
                  </div>

                  <div>
                    <label htmlFor="edit-avatar" className={styles.label}>
                      Avatar Image URL <span className={styles.labelHint}>(optional)</span>
                    </label>
                    <input
                      id="edit-avatar"
                      type="url"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="https://..."
                      className={styles.input}
                      disabled={isSaving}
                    />
                  </div>

                  <div className={styles.fullWidth}>
                    <label htmlFor="edit-bio" className={styles.label}>
                      Bio &amp; Research Focus
                    </label>
                    <textarea
                      id="edit-bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Share your analytical focus or curiosity interests..."
                      className={`${styles.input} ${styles.textarea}`}
                      disabled={isSaving}
                    />
                  </div>

                  <div className={`${styles.fullWidth} ${styles.actionRow}`}>
                    {dirty && (
                      <span className={styles.dirtyPill} role="status">
                        Unsaved changes
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className={styles.guestActionSecondary}
                      style={{ padding: '10px var(--space-5)', display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)', borderRadius: 'var(--radius-md)', fontSize: 'var(--font-size-xs)', fontWeight: 600, cursor: 'pointer' }}
                    >
                      <LogOut size={15} aria-hidden="true" /> Sign Out
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving || !dirty}
                      className={styles.saveBtn}
                    >
                      <Save size={15} aria-hidden="true" />
                      <span>{isSaving ? 'Saving...' : 'Save Identity'}</span>
                    </button>
                  </div>
                </form>
              )}
            </GlassCard>

            {/* ACCOUNT SECURITY */}
            {user && (
              <GlassCard>
                <div className={styles.sectionHeader}>
                  <div className={styles.sectionHeaderInner}>
                    <KeyRound size={20} style={{ color: 'var(--accent-cyan)' }} aria-hidden="true" />
                    <span>Account Security</span>
                  </div>
                </div>

                <div className={styles.securityList}>
                  <div className={styles.securityRow}>
                    <div className={styles.securityIcon}>
                      <Mail size={16} aria-hidden="true" />
                    </div>
                    <div className={styles.securityBody}>
                      <span className={styles.securityTitle}>Authenticated Email</span>
                      <span className={styles.securityValue}>{user.email}</span>
                    </div>
                    <Badge variant="muted">Private</Badge>
                  </div>

                  <div className={styles.securityRow}>
                    <div className={styles.securityIcon}>
                      <Fingerprint size={16} aria-hidden="true" />
                    </div>
                    <div className={styles.securityBody}>
                      <span className={styles.securityTitle}>Session Status</span>
                      <span className={styles.securityValue}>
                        <span className={styles.statusDot} aria-hidden="true" />
                        Active secure session (cookie-based)
                      </span>
                    </div>
                    <Badge variant="emerald">Verified</Badge>
                  </div>

                  <div className={styles.securityRow}>
                    <div className={styles.securityIcon} style={{ color: 'var(--accent-amber)' }}>
                      <KeyRound size={16} aria-hidden="true" />
                    </div>
                    <div className={styles.securityBody}>
                      <span className={styles.securityTitle}>Password</span>
                      <span className={styles.securityValue}>
                        {passwordLinkSent
                          ? 'A secure change link was sent to your email.'
                          : 'Change your password via a secure email link.'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRequestPasswordLink}
                      disabled={passwordLinkSent}
                      className={styles.guestActionSecondary}
                      style={{ padding: '8px var(--space-4)', display: 'inline-flex', alignItems: 'center', gap: '6px', borderRadius: 'var(--radius-md)', fontSize: 'var(--font-size-xs)', fontWeight: 600, cursor: 'pointer' }}
                    >
                      {passwordLinkSent ? 'Link Sent' : 'Email Change Link'}
                    </button>
                  </div>
                </div>
              </GlassCard>
            )}

            {/* CLOUD PROGRESS */}
            <GlassCard>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionHeaderInner}>
                  <Cloud size={20} style={{ color: 'var(--accent-violet)' }} aria-hidden="true" />
                  <span>Cloud Trajectory Storage</span>
                </div>
                <span className={styles.sectionNote}>Powered by your account</span>
              </div>

              <div className={styles.progressGrid}>
                <div className={styles.progressStat}>
                  <div className={styles.progressIcon}>
                    <Cloud size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <div className={styles.progressValue}>{cloudCount === null ? '—' : cloudCount}</div>
                    <div className={styles.progressLabel}>
                      {user ? 'trajectories synced to cloud' : 'sign in to sync'}
                    </div>
                  </div>
                </div>

                <div className={styles.progressStat}>
                  <div className={styles.progressIcon} style={{ color: 'var(--accent-emerald)' }}>
                    <HardDrive size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <div className={styles.progressValue}>{localCount}</div>
                    <div className={styles.progressLabel}>session records on this device</div>
                  </div>
                </div>
              </div>

              {user ? (
                <div className={styles.progressNote}>
                  <Cloud size={14} aria-hidden="true" />
                  <span>
                    Your trajectories sync automatically when signed in. View everything in{' '}
                    <Link href="/history" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>
                      Session History
                    </Link>
                    .
                  </span>
                </div>
              ) : (
                <div className={styles.progressNote}>
                  <Cloud size={14} aria-hidden="true" />
                  <span>Sign in to begin cloud syncing — local sessions stay safely on this device.</span>
                </div>
              )}
            </GlassCard>

            {/* VERIFIED MILESTONES */}
            <GlassCard>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionHeaderInner}>
                  <Award size={20} style={{ color: 'var(--accent-amber)' }} aria-hidden="true" />
                  <span>Verified Milestones</span>
                </div>
                <span className={styles.sectionNote}>
                  {user ? `${awardedBadges.length} awarded` : 'requires account'}
                </span>
              </div>

              {user ? (
                awardedBadges.length > 0 ? (
                  <div className={styles.badgeWall}>
                    {awardedBadges.map((row) => (
                      <div key={row.id} className={styles.badgeCard}>
                        <Badge variant={row.badge.visualVariant}>{row.badge.rarity}</Badge>
                        <div className={styles.badgeMeta}>
                          <span className={styles.badgeName}>{row.badge.name}</span>
                          {row.note && <span className={styles.badgeNote}>{row.note}</span>}
                          {row.awardedAt && (
                            <span className={styles.badgeNote}>
                              Awarded {new Date(row.awardedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.badgeEmpty}>
                    <Award size={22} style={{ color: 'var(--accent-amber)' }} aria-hidden="true" />
                    <span className={styles.badgeEmptyTitle}>No verified milestones yet</span>
                    <span className={styles.badgeEmptyText}>
                      Your MINDSPACE identity will collect verified milestones here — achievements
                      earned for completing experiences appear as token-backed badges.
                    </span>
                  </div>
                )
              ) : (
                <div className={styles.badgeEmpty}>
                  <Award size={22} style={{ color: 'var(--accent-amber)' }} aria-hidden="true" />
                  <span className={styles.badgeEmptyTitle}>Milestones follow your identity</span>
                  <span className={styles.badgeEmptyText}>
                    Create an account to start collecting verified milestones. Your MINDSPACE identity
                    will collect them right here.
                  </span>
                </div>
              )}
            </GlassCard>

            {/* IDENTITY EXTENSIONS */}
            <GlassCard>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionHeaderInner}>
                  <Shield size={20} style={{ color: 'var(--accent-violet)' }} aria-hidden="true" />
                  <span>Identity Extensions</span>
                </div>
                <span className={styles.sectionNote}>Several extensions are already live</span>
              </div>

              <div className={styles.extensionGrid}>
                <div className={`${styles.extensionCard} ${styles.live}`}>
                  <div className={styles.extensionTitle}>
                    <Bookmark size={16} style={{ color: 'var(--accent-cyan)' }} aria-hidden="true" />
                    <span>Saved Trajectories</span>
                    <Badge variant="emerald">Live</Badge>
                  </div>
                  <p className={styles.extensionDesc}>
                    Every completed experience is stored — locally on this device and synced to your
                    cloud identity when signed in.
                  </p>
                  <Link href="/history" className={styles.extensionLink}>
                    Open Trajectory Archive <ChevronRight size={13} aria-hidden="true" />
                  </Link>
                </div>

                <div className={styles.extensionCard}>
                  <div className={styles.extensionTitle}>
                    <Users size={16} style={{ color: 'var(--accent-violet)' }} aria-hidden="true" />
                    <span>Community Handle</span>
                    <Badge variant="muted">Planned</Badge>
                  </div>
                  <p className={styles.extensionDesc}>
                    Share structured insights, counterfactual scenarios, and research trajectories with
                    the MINDSPACE community. Arriving in a later phase.
                  </p>
                </div>

                <div className={styles.extensionCard}>
                  <div className={styles.extensionTitle}>
                    <MessageSquare size={16} style={{ color: 'var(--accent-emerald)' }} aria-hidden="true" />
                    <span>Direct Communications</span>
                    <Badge variant="muted">Planned</Badge>
                  </div>
                  <p className={styles.extensionDesc}>
                    Collaborate with other researchers on joint investigations. Arriving in a later phase.
                  </p>
                </div>
              </div>
            </GlassCard>
          </>
        )}
      </div>
    </Container>
  );
};