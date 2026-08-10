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
  Lock,
  RefreshCw,
  History,
  AtSign,
} from 'lucide-react';
import { authService } from '@/services/auth/authService';
import { createClient } from '@/lib/supabase/client';
import { historyService } from '@/services/history/historyService';
import { cloudHistoryService } from '@/services/history/cloudHistoryService';
import { UserProfile, UserAccountStatus } from '@/types/user';
import { BadgeDefinition } from '@/types/admin';
import { translateAuthError } from '@/features/auth/errors';
import { SessionIdentity } from '@/lib/auth/identity';
import styles from './Account.module.css';

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

interface AwardedBadge {
  id: string;
  awardedAt?: string;
  note?: string;
  badge: BadgeDefinition;
}

export interface AccountViewProps {
  initialIdentity?: SessionIdentity | null;
}

export const AccountView: React.FC<AccountViewProps> = ({ initialIdentity = null }) => {
  const router = useRouter();

  const seededUser = initialIdentity?.user ?? null;
  const seededProfile = initialIdentity?.profile ?? null;

  // Edit form state — seeded from the authoritative server profile
  const [username, setUsername] = useState(seededProfile?.username || '');
  const [displayName, setDisplayName] = useState(seededProfile?.displayName || '');
  const [avatarUrl, setAvatarUrl] = useState(seededProfile?.avatarUrl || '');
  const [bio, setBio] = useState(seededProfile?.bio || '');

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Real persistence statistics
  const [cloudCount, setCloudCount] = useState<number | null>(null);
  const [localCount, setLocalCount] = useState<number>(0);
  const [awardedBadges, setAwardedBadges] = useState<AwardedBadge[]>([]);
  const [passwordLinkSent, setPasswordLinkSent] = useState(false);

  const [user, setUser] = useState<{ id: string; email: string; created_at?: string } | null>(
    seededUser ? { id: seededUser.id, email: seededUser.email, created_at: seededUser.createdAt } : null
  );
  const [profile, setProfile] = useState<UserProfile | null>(seededProfile);
  const [joinedAt, setJoinedAt] = useState<string | null>(
    seededProfile?.createdAt || seededUser?.createdAt || null
  );
  const [isLoading, setIsLoading] = useState(!initialIdentity);

  // Server identity is CANONICAL for whether a signed-in session exists.
  // Re-seeded whenever the server re-renders with a fresh identity (navigation,
  // router.refresh() after auth events) so this component can never drift from
  // the server's answer about authenticated vs. signed-out.
  const [syncedIdentity, setSyncedIdentity] = useState<SessionIdentity | null>(
    initialIdentity
  );
  if (syncedIdentity !== initialIdentity) {
    setSyncedIdentity(initialIdentity);
    setUser(initialIdentity?.user ?? null);
    setProfile(initialIdentity?.profile ?? null);
    setJoinedAt(
      initialIdentity?.profile?.createdAt ?? initialIdentity?.user?.createdAt ?? null
    );
    setUsername(initialIdentity?.profile?.username ?? '');
    setDisplayName(initialIdentity?.profile?.displayName ?? '');
    setAvatarUrl(initialIdentity?.profile?.avatarUrl ?? '');
    setBio(initialIdentity?.profile?.bio ?? '');
    setErrorMsg(null);
    setIsLoading(initialIdentity === null);
  }

  // Authenticated vs. signed-out is decided EXCLUSIVELY from the canonical
  // server identity + auth events. A missing/failed profile fetch must never
  // downgrade an authenticated session to the guest identity.
  const isAuthenticated = user !== null;

  // Non-sensitive notice for authenticated sessions whose profile row cannot
  // be obtained ('not-found' vs 'error'); never rendered as a signed-out guest.
  const [identityNotice, setIdentityNotice] = useState<
    'error' | 'not-found' | null
  >(null);

  // Derived identity readiness for authenticated sessions without a profile:
  // 'loading' while client enrichment is in flight, 'error' on fetch failure,
  // 'not-found' when the row is missing. Never a guest state.
  const identityLoadState: 'found' | 'loading' | 'error' | 'not-found' =
    profile !== null ? 'found' : identityNotice ?? 'loading';

  const usernameValid = !username || USERNAME_PATTERN.test(username.trim());

  const dirty =
    user !== null &&
    (username.trim().toLowerCase() !== (profile?.username ?? '') ||
      displayName.trim() !== (profile?.displayName ?? '') ||
      avatarUrl.trim() !== (profile?.avatarUrl ?? '') ||
      bio.trim() !== (profile?.bio ?? ''));

  const loadAccountData = useCallback(async () => {
    const supabase = createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    const localEntries = historyService.getLocalHistory();

    if (!authUser) {
      return { status: 'signed-out' as const, localCount: localEntries.length };
    }

    const profileResult = await authService.fetchProfile(authUser.id);
    const cloud = await cloudHistoryService.fetchCloudSessions();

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

    const awardedBadges = Array.isArray(badgeRows)
      ? badgeRows.map((row) => ({
          id: row.id,
          awardedAt: row.awarded_at,
          note: row.note,
          badge: row.badge,
        }))
      : [];

    return {
      status: 'ready' as const,
      authUser: { id: authUser.id, email: authUser.email || '', created_at: authUser.created_at },
      profileResult,
      localCount: localEntries.length,
      cloudCount: cloud.length,
      awardedBadges,
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const sync = syncedIdentity;

    loadAccountData()
      .then((data) => {
        if (cancelled) return;

        setLocalCount(data.localCount);

        if (data.status === 'signed-out') {
          // Client confirms there is no session. If the server ALSO said
          // signed-out, this is a genuine guest — reset to guest state.
          // If the server said authenticated, do NOT downgrade: real
          // sign-outs arrive via the SIGNED_OUT auth event + refresh below.
          if (!sync) {
            setUser(null);
            setProfile(null);
            setCloudCount(null);
            setAwardedBadges([]);
            setIdentityNotice(null);
          }
          return;
        }

        // A client-side session should never override the server's verdict.
        // If the server rendered a guest identity but the client found a
        // session (stale RSC payload), stay guest until the server agrees —
        // SIGNED_IN triggers router.refresh() which re-renders the truth.
        if (!sync) {
          return;
        }

        setUser(data.authUser);
        setCloudCount(data.cloudCount);
        setAwardedBadges(data.awardedBadges);

        if (data.profileResult.status === 'found') {
          setProfile(data.profileResult.profile);
          setUsername(data.profileResult.profile.username || '');
          setDisplayName(data.profileResult.profile.displayName || '');
          setAvatarUrl(data.profileResult.profile.avatarUrl || '');
          setBio(data.profileResult.profile.bio || '');
          setJoinedAt(
            data.profileResult.profile.createdAt || data.authUser.created_at || null
          );
          setIdentityNotice(null);
        } else if (data.profileResult.status === 'not-found') {
          // Authenticated session exists but the profile row is missing —
          // NEVER treated as guest. Keep the seeded profile if the server
          // had one (RLS/consistency hiccup); otherwise surface a notice.
          if (!sync.profile) {
            setProfile(null);
            setIdentityNotice('not-found');
          }
          setJoinedAt(data.authUser.created_at || null);
        } else {
          // Profile fetch itself failed (network / RLS / malformed row).
          // Do not blank a seeded profile; only a server-rendered guest may
          // be shown as guest.
          if (!sync.profile) {
            setIdentityNotice('error');
          }
          setJoinedAt(data.authUser.created_at || null);
        }
      })
      .catch(() => {
        if (!cancelled && !sync) {
          setErrorMsg('Failed to load your identity data.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loadAccountData, syncedIdentity]);

  // Retry the failed client-side enrichment (network hiccup) without ever
  // touching the guest/authenticated verdict, which is server-owned.
  const handleRetryProfileLoad = useCallback(() => {
    setIdentityNotice(null);
    loadAccountData()
      .then((data) => {
        if (data.status !== 'ready' || !syncedIdentity) return;
        setCloudCount(data.cloudCount);
        setAwardedBadges(data.awardedBadges);
        if (data.profileResult.status === 'found') {
          setProfile(data.profileResult.profile);
          setUsername(data.profileResult.profile.username || '');
          setDisplayName(data.profileResult.profile.displayName || '');
          setAvatarUrl(data.profileResult.profile.avatarUrl || '');
          setBio(data.profileResult.profile.bio || '');
          setJoinedAt(
            data.profileResult.profile.createdAt || data.authUser.created_at || null
          );
          setIdentityNotice(null);
        } else {
          setIdentityNotice(data.profileResult.status);
        }
      })
      .catch(() => {
        setIdentityNotice('error');
      });
  }, [loadAccountData, syncedIdentity]);

  // Reactive auth transitions: the identity itself is server-rendered, so a
  // sign-in only needs a refresh; a sign-out resets this view to guest state.
  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
        setCloudCount(null);
        setAwardedBadges([]);
        setUsername('');
        setDisplayName('');
        setAvatarUrl('');
        setBio('');
        setJoinedAt(null);
        setIdentityNotice(null);
        router.refresh();
      } else if (event === 'SIGNED_IN') {
        router.refresh();
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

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
    setSaveError(null);
    setSaveSuccess(null);

    const cleanUsername = username.trim().toLowerCase();
    if (!USERNAME_PATTERN.test(cleanUsername)) {
      setSaveError('Username must be 3-20 characters long and contain only letters, numbers, and underscores.');
      return;
    }

    setIsSaving(true);

    try {
      const supabase = createClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();

      if (!authUser) {
        setSaveError('You need to be signed in to edit your identity.');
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
        setSaveError(translateAuthError(error.message, 'Failed to update profile. Please try again.'));
      } else {
        setSaveSuccess('Your identity has been updated.');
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
      setSaveError('An unexpected error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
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
  const displayLabel = displayName || username || 'MINDSPACE Researcher';

  return (
    <Container>
      <PageHeader
        title={isLoading ? 'Account' : 'Your MINDSPACE Identity'}
        subtitle="Your identity layer — profile, account security, cloud persistence, and verified milestones."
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
            {/* ================= 1. IDENTITY HERO ================= */}
            <GlassCard className={styles.heroCard}>
              {isAuthenticated ? (
                profile ? (
                  <div className={styles.heroLayout}>
                    <div
                      className={`${styles.heroAvatar} ${
                        isAdmin ? styles.heroAvatarAdmin : styles.heroAvatarResearcher
                      }`}
                    >
                      {avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={avatarUrl} alt={displayLabel} />
                      ) : (
                        getInitials(displayLabel)
                      )}
                    </div>

                    <div className={styles.heroIdentity}>
                      <div className={styles.heroNameRow}>
                        <h2 className={styles.heroName}>{displayLabel}</h2>
                        <span className={styles.heroHandle}>
                          <AtSign size={13} aria-hidden="true" />
                          {username || 'researcher'}
                        </span>
                      </div>

                      <div className={styles.heroRoleBand}>
                        <div className={styles.heroRoleLine}>
                          {isAdmin ? (
                            <Badge variant="gold_shimmer">
                              <Shield size={11} aria-hidden="true" /> ADMIN
                            </Badge>
                          ) : (
                            <Badge variant="emerald">
                              <Shield size={11} aria-hidden="true" /> RESEARCHER
                            </Badge>
                          )}
                          {accountStatus === 'suspended' && <Badge variant="rose">Suspended</Badge>}
                        </div>
                        <span className={styles.heroRoleText}>
                          {isAdmin ? 'MINDSPACE Administrator' : 'MINDSPACE Researcher'}
                        </span>
                      </div>

                      <div className={styles.heroMeta}>
                        <span>
                          <Mail size={12} aria-hidden="true" /> {user.email}
                        </span>
                        {joinedText && (
                          <span>
                            <Calendar size={12} aria-hidden="true" /> Member since {joinedText}
                          </span>
                        )}
                        {accountStatus === 'active' && (
                          <span className={styles.heroStatusActive}>
                            <CheckCircle2 size={12} aria-hidden="true" /> Active
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={styles.identityNotice}>
                    <div className={styles.heroAvatar}>
                      <Fingerprint size={30} aria-hidden="true" />
                    </div>
                    <div className={styles.guestHeroInfo}>
                      <h2 className={styles.guestTitle}>Authenticated Identity</h2>
                      <p className={styles.guestDesc}>
                        {user?.email ? `${user.email} — ` : ''}
                        {identityLoadState === 'loading'
                          ? 'Retrieving your identity profile...'
                          : identityLoadState === 'error'
                            ? 'Your session is active, but your identity profile is temporarily unavailable.'
                            : 'Your session is active, but no identity profile was found for your account.'}
                      </p>
                    </div>
                    {identityLoadState === 'error' && (
                      <div className={styles.guestActions}>
                        <button
                          type="button"
                          className={styles.primaryBtn}
                          onClick={handleRetryProfileLoad}
                        >
                          <RefreshCw size={15} aria-hidden="true" /> Retry
                        </button>
                      </div>
                    )}
                  </div>
                )
              ) : (
                <div className={styles.guestHero}>
                  <div className={styles.heroAvatar}>
                    <UserRound size={30} aria-hidden="true" />
                  </div>
                  <div className={styles.guestHeroInfo}>
                    <h2 className={styles.guestTitle}>Guest Identity</h2>
                    <p className={styles.guestDesc}>
                      You&apos;re exploring MINDSPACE without an account. Your sessions stay on this
                      device — create an identity to keep trajectories and milestones everywhere.
                    </p>
                  </div>
                  <div className={styles.guestActions}>
                    <Link href="/signup" className={styles.primaryBtn}>
                      <Sparkles size={15} aria-hidden="true" /> Create Account
                    </Link>
                    <Link href="/login" className={styles.secondaryBtn}>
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
            </GlassCard>

            {/* ================= 2. PROFILE ================= */}
            {isAuthenticated && profile && (
              <GlassCard className={styles.editorCard}>
                <div className={styles.sectionHeader}>
                  <div className={styles.sectionHeaderInner}>
                    <span className={styles.sectionIcon}>
                      <UserRound size={16} aria-hidden="true" />
                    </span>
                    <div>
                      <span className={styles.sectionTitle}>Profile</span>
                      <span className={styles.sectionSubtitle}>How your identity appears</span>
                    </div>
                  </div>
                  {dirty && (
                    <span className={styles.dirtyPill} role="status">
                      Unsaved changes
                    </span>
                  )}
                </div>

                {saveError && (
                  <div className={styles.errorBanner} role="alert" aria-live="assertive">
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>{saveError}</span>
                  </div>
                )}

                {saveSuccess && (
                  <div className={styles.successBanner} role="status" aria-live="polite">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{saveSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className={styles.editorGrid}>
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
                      tabIndex={-1}
                    />
                    <span className={styles.fieldHint}>Your authentication email cannot be changed here.</span>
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
                    <button type="submit" disabled={isSaving || !dirty} className={styles.saveBtn}>
                      <Save size={15} aria-hidden="true" />
                      <span>{isSaving ? 'Saving...' : 'Save Identity'}</span>
                    </button>
                  </div>
                </form>
              </GlassCard>
            )}

            <div className={styles.infoGrid}>
              {/* ================= 3. ACCOUNT SECURITY ================= */}
              <GlassCard className={styles.compactCard}>
                <div className={styles.sectionHeader}>
                  <div className={styles.sectionHeaderInner}>
                    <span className={styles.sectionIcon}>
                      <KeyRound size={16} aria-hidden="true" />
                    </span>
                    <div>
                      <span className={styles.sectionTitle}>Account Security</span>
                      {isAuthenticated && (
                        <span className={styles.sectionSubtitle}>Secure session</span>
                      )}
                    </div>
                  </div>
                  {isAuthenticated && <Badge variant="emerald">Verified</Badge>}
                </div>

                {isAuthenticated ? (
                  <div className={styles.securityRows}>
                    <div className={styles.securityRow}>
                      <div className={styles.securityIcon}>
                        <Mail size={16} aria-hidden="true" />
                      </div>
                      <div className={styles.securityBody}>
                        <span className={styles.securityTitle}>Authenticated Email</span>
                        <span className={styles.securityValue}>{user.email}</span>
                      </div>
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
                    </div>

                    <div className={styles.securityRow}>
                      <div className={styles.securityIcon}>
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
                        className={styles.securityAction}
                      >
                        {passwordLinkSent ? 'Link Sent' : 'Email Change Link'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={styles.teaser}>
                    <div className={styles.teaserIcon}>
                      <Lock size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <div className={styles.teaserTitle}>Security controls</div>
                      <p className={styles.teaserText}>
                        Secure sign-in, password recovery, and session controls become
                        available once you create an account.
                      </p>
                    </div>
                    <Link href="/signup" className={styles.teaserLink}>
                      Create Account <ChevronRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </GlassCard>

              {/* ================= 4. PROGRESS / HISTORY ================= */}
              <GlassCard className={styles.compactCard}>
                <div className={styles.sectionHeader}>
                  <div className={styles.sectionHeaderInner}>
                    <span className={styles.sectionIcon}>
                      <History size={16} aria-hidden="true" />
                    </span>
                    <div>
                      <span className={styles.sectionTitle}>Trajectory Archive</span>
                      <span className={styles.sectionSubtitle}>
                        {isAuthenticated ? 'Cloud + device' : 'Device only'}
                      </span>
                    </div>
                  </div>
                  <span className={styles.sectionNote}>
                    {isAuthenticated ? `${cloudCount ?? '—'} cloud` : 'sign in to sync'}
                  </span>
                </div>

                <div className={styles.progressGrid}>
                  <div className={styles.progressStat}>
                    <div className={styles.progressIcon}>
                      <Cloud size={17} aria-hidden="true" />
                    </div>
                    <div className={styles.progressBody}>
                      <div className={styles.progressValue}>{cloudCount === null ? '—' : cloudCount}</div>
                      <div className={styles.progressLabel}>
                        {isAuthenticated ? 'trajectories synced to cloud' : 'sign in to sync'}
                      </div>
                    </div>
                  </div>

                  <div className={styles.progressStat}>
                    <div className={styles.progressIcon}>
                      <HardDrive size={17} aria-hidden="true" />
                    </div>
                    <div className={styles.progressBody}>
                      <div className={styles.progressValue}>{localCount}</div>
                      <div className={styles.progressLabel}>session records on this device</div>
                    </div>
                  </div>
                </div>

                <div className={styles.progressNote}>
                  <Cloud size={14} aria-hidden="true" />
                  <span>
                    {isAuthenticated ? (
                      <>
                        Your trajectories sync automatically when signed in. View everything in{' '}
                        <Link href="/history" className={styles.inlineLink}>
                          Session History
                        </Link>
                        .
                      </>
                    ) : (
                      <>
                        Create an account to sync device sessions to your cloud identity and keep
                        them safe across devices.
                      </>
                    )}
                  </span>
                </div>
              </GlassCard>
            </div>

            {/* ================= 5. BADGES ================= */}
            <GlassCard className={styles.compactCard}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionHeaderInner}>
                  <span className={styles.sectionIcon}>
                    <Award size={16} aria-hidden="true" />
                  </span>
                  <div>
                    <span className={styles.sectionTitle}>Verified Milestones</span>
                    <span className={styles.sectionSubtitle}>Token-backed achievements</span>
                  </div>
                </div>
                <span className={styles.sectionNote}>
                  {isAuthenticated ? `${awardedBadges.length} awarded` : 'requires account'}
                </span>
              </div>

              {isAuthenticated ? (
                awardedBadges.length > 0 ? (
                  <div className={styles.badgeWall}>
                    {awardedBadges.map((row) => (
                      <div key={row.id} className={styles.badgeCard}>
                        <Badge variant={row.badge.visualVariant}>
                          {row.badge.rarity}
                        </Badge>
                        <div className={styles.badgeMeta}>
                          <span className={styles.badgeName}>{row.badge.name}</span>
                          {row.awardedAt && (
                            <span className={styles.badgeNote}>
                              Awarded {new Date(row.awardedAt).toLocaleDateString()}
                            </span>
                          )}
                          {row.note && <span className={styles.badgeNote}>{row.note}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.badgeEmpty}>
                    <div className={styles.badgeEmptyIcon}>
                      <Award size={20} aria-hidden="true" />
                    </div>
                    <div>
                      <div className={styles.badgeEmptyTitle}>No verified milestones yet</div>
                      <p className={styles.badgeEmptyText}>
                        Achievements earned for completing experiences appear here as token-backed badges.
                      </p>
                    </div>
                  </div>
                )
              ) : (
                <div className={styles.badgeEmpty}>
                  <div className={styles.badgeEmptyIcon}>
                    <Award size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <div className={styles.badgeEmptyTitle}>Milestones follow your identity</div>
                    <p className={styles.badgeEmptyText}>
                      Create an account to start collecting verified milestones — they will appear
                      right here.
                    </p>
                  </div>
                </div>
              )}
            </GlassCard>

            {/* ================= 6. EXTENSIONS ================= */}
            <GlassCard className={styles.compactCard}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionHeaderInner}>
                  <span className={styles.sectionIcon}>
                    <Shield size={16} aria-hidden="true" />
                  </span>
                  <div>
                    <span className={styles.sectionTitle}>Identity Extensions</span>
                    <span className={styles.sectionSubtitle}>Live now + planned</span>
                  </div>
                </div>
                <span className={styles.sectionNote}>Live + planned</span>
              </div>

              <div className={styles.extensionGrid}>
                <div className={`${styles.extensionCard} ${styles.live}`}>
                  <div className={styles.extensionTitle}>
                    <span className={styles.extensionIcon}>
                      <Bookmark size={15} aria-hidden="true" />
                    </span>
                    <span>Saved Trajectories</span>
                    <Badge variant="emerald" className={styles.badgeAuto}>Live</Badge>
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
                    <span className={styles.extensionIcon}>
                      <Users size={15} aria-hidden="true" />
                    </span>
                    <span>Community Handle</span>
                    <Badge variant="muted" className={styles.badgeAuto}>Planned</Badge>
                  </div>
                  <p className={styles.extensionDesc}>
                    Share structured insights, counterfactual scenarios, and research trajectories with
                    the MINDSPACE community. Arriving in a later phase.
                  </p>
                </div>

                <div className={styles.extensionCard}>
                  <div className={styles.extensionTitle}>
                    <span className={styles.extensionIcon}>
                      <MessageSquare size={15} aria-hidden="true" />
                    </span>
                    <span>Direct Communications</span>
                    <Badge variant="muted" className={styles.badgeAuto}>Planned</Badge>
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