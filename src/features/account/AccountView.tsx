'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Container, PageHeader } from '@/components/shared/Container';
import { GlassCard } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import {
  User as UserIcon,
  Shield,
  CheckCircle2,
  LogOut,
  Save,
  Award,
  Users,
  MessageSquare,
  Bookmark,
  AlertCircle,
} from 'lucide-react';
import { authService } from '@/services/auth/authService';
import { createClient } from '@/lib/supabase/client';
import { UserProfile } from '@/types/user';
import styles from './Account.module.css';

export const AccountView: React.FC = () => {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [email, setEmail] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Edit form state
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bio, setBio] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadAccountData() {
      setIsLoading(true);
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          setEmail(user.email || '');
          const userProfile = await authService.fetchProfile(user.id);
          if (userProfile) {
            setProfile(userProfile);
            setUsername(userProfile.username || '');
            setDisplayName(userProfile.displayName || '');
            setAvatarUrl(userProfile.avatarUrl || '');
            setBio(userProfile.bio || '');
          } else {
            // Fallback for user without DB profile row
            const fallback = authService.getCurrentProfile();
            if (fallback) {
              setProfile(fallback);
              setUsername(user.user_metadata?.username || fallback.userId);
              setDisplayName(user.user_metadata?.display_name || fallback.displayName);
            }
          }
        } else {
          // Guest fallback
          const fallbackUser = authService.getCurrentUser();
          const fallbackProfile = authService.getCurrentProfile();
          if (fallbackUser && fallbackProfile) {
            setEmail(fallbackUser.email);
            setProfile(fallbackProfile);
            setUsername(fallbackUser.username);
            setDisplayName(fallbackProfile.displayName);
          }
        }
      } catch {
        setErrorMsg('Failed to load profile settings.');
      } finally {
        setIsLoading(false);
      }
    }

    loadAccountData();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanUsername = username.trim().toLowerCase();
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleanUsername)) {
      setErrorMsg('Username must be 3-20 characters long and contain only letters, numbers, and underscores.');
      return;
    }

    setIsSaving(true);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        // Fallback for guest dev mode
        setSuccessMsg('Profile changes saved locally.');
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
        .eq('id', user.id);

      if (error) {
        if (error.message.includes('username')) {
          setErrorMsg('This username is already taken by another researcher.');
        } else {
          setErrorMsg('Failed to update profile. Please try again.');
        }
      } else {
        setSuccessMsg('Your profile has been updated successfully!');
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

  const getInitials = (name: string) => {
    if (!name) return 'MS';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <Container>
      <PageHeader
        title="Account & Profile"
        subtitle="Manage your MINDSPACE cloud identity, profile settings, and account session."
        badge={
          profile?.role === 'admin' ? (
            <Badge variant="cyan">Administrator</Badge>
          ) : (
            <Badge variant="emerald">Researcher</Badge>
          )
        }
      />

      <div className={styles.accountStack}>
        <GlassCard>
          <div className={styles.profileHero}>
            <div className={styles.avatarLarge}>
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={displayName}
                  style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                getInitials(displayName || username)
              )}
            </div>

            <div className={styles.heroInfo}>
              <h2 className={styles.displayNameTitle}>{displayName || username || 'Lead Investigator'}</h2>
              <span className={styles.usernameTag}>@{username || 'researcher'}</span>

              <div className={styles.heroMeta}>
                <Badge variant="muted">
                  <Shield size={12} style={{ marginRight: '4px' }} />
                  {profile?.role === 'admin' ? 'Admin Role' : 'Standard User'}
                </Badge>
                <Badge variant="cyan">
                  <CheckCircle2 size={12} style={{ marginRight: '4px' }} />
                  {profile?.status === 'active' ? 'Account Active' : 'Suspended'}
                </Badge>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className={styles.errorBanner} role="alert" style={{ marginTop: 'var(--space-4)', padding: 'var(--space-3)', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', color: '#fca5a5', fontSize: 'var(--font-size-xs)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className={styles.successBanner} role="status" style={{ marginTop: 'var(--space-4)', padding: 'var(--space-3)', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: 'var(--radius-md)', color: '#6ee7b7', fontSize: 'var(--font-size-xs)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} />
              <span>{successMsg}</span>
            </div>
          )}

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
                disabled={isLoading || isSaving}
              />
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
                disabled={isLoading || isSaving}
              />
            </div>

            <div>
              <label htmlFor="edit-email" className={styles.label}>
                Email Address (Read-only)
              </label>
              <input
                id="edit-email"
                type="email"
                readOnly
                value={email}
                className={`${styles.input} ${styles.readOnlyInput}`}
              />
            </div>

            <div>
              <label htmlFor="edit-avatar" className={styles.label}>
                Avatar Image URL (Optional)
              </label>
              <input
                id="edit-avatar"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://..."
                className={styles.input}
                disabled={isLoading || isSaving}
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
                disabled={isLoading || isSaving}
              />
            </div>

            <div className={`${styles.fullWidth} ${styles.actionRow}`}>
              <button type="submit" disabled={isLoading || isSaving} className={styles.saveBtn}>
                <Save size={16} />
                <span>{isSaving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
              </button>

              <button type="button" onClick={handleSignOut} className={styles.signOutBtn}>
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          </form>
        </GlassCard>

        {/* Future Platform Ecosystem Placeholders */}
        <GlassCard>
          <div className={styles.placeholderTitle} style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-2)' }}>
            <UserIcon size={20} style={{ color: 'var(--accent-violet)' }} />
            <span>MINDSPACE Identity Extensions</span>
          </div>

          <div className={styles.placeholderGrid}>
            <div className={styles.placeholderCard}>
              <div className={styles.placeholderTitle}>
                <Award size={16} style={{ color: 'var(--accent-amber)' }} />
                <span>Cognitive Badges</span>
              </div>
              <p className={styles.placeholderDesc}>
                Earn verified cognitive achievements and milestone badges as you complete complex analytical challenges.
              </p>
              <div style={{ alignSelf: 'flex-start' }}>
                <Badge variant="muted">Phase D</Badge>
              </div>
            </div>

            <div className={styles.placeholderCard}>
              <div className={styles.placeholderTitle}>
                <Users size={16} style={{ color: 'var(--accent-cyan)' }} />
                <span>Community Handle</span>
              </div>
              <p className={styles.placeholderDesc}>
                Share structured insights, counterfactual scenarios, and research trajectories with the MINDSPACE community.
              </p>
              <div style={{ alignSelf: 'flex-start' }}>
                <Badge variant="muted">Phase E</Badge>
              </div>
            </div>

            <div className={styles.placeholderCard}>
              <div className={styles.placeholderTitle}>
                <MessageSquare size={16} style={{ color: 'var(--accent-emerald)' }} />
                <span>Direct Communications</span>
              </div>
              <p className={styles.placeholderDesc}>
                Collaborate with other researchers on joint investigations and deep-dive conceptual trajectories.
              </p>
              <div style={{ alignSelf: 'flex-start' }}>
                <Badge variant="muted">Phase F</Badge>
              </div>
            </div>

            <div className={styles.placeholderCard}>
              <div className={styles.placeholderTitle}>
                <Bookmark size={16} style={{ color: 'var(--accent-violet)' }} />
                <span>Saved Trajectories</span>
              </div>
              <p className={styles.placeholderDesc}>
                Pin critical AI results, OSINT evidence files, and custom mental models to your cloud identity workspace.
              </p>
              <div style={{ alignSelf: 'flex-start' }}>
                <Badge variant="muted">Phase C</Badge>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </Container>
  );
};
