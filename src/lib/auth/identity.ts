import { createClient } from '@/lib/supabase/server';
import { UserProfile, UserRole, UserAccountStatus } from '@/types/user';

/**
 * AUTHORITATIVE session identity for the MINDSPACE platform.
 *
 * Single source of truth for "who is signed in":
 *   Supabase Auth cookie session (SSR)
 *     -> auth.users (id, email)
 *     -> public.profiles (id = auth.uid())  -> profile fields
 *     -> Header, Account/Profile, auth-route guards
 *
 * Everything that renders identity on the platform reads from this one
 * server-side helper. Client components only react to auth STATE EVENTS;
 * they never re-derive the identity independently.
 */

export interface SessionUser {
  id: string;
  email: string;
  createdAt?: string;
}

export interface SessionIdentity {
  user: SessionUser;
  profile: UserProfile | null;
}

export interface HeaderIdentity {
  displayName: string;
  username: string;
  avatarUrl?: string;
  role: 'admin' | 'researcher' | null;
}

const DEFAULT_PROFILE_KEYS = {
  level: 1,
  totalXp: 0,
  preferences: {
    theme: 'obsidian' as const,
    compactView: false,
    soundEnabled: true,
    aiAssistEnabled: true,
  },
  stats: {
    experiencesCompleted: 0,
    totalTimeSpentSeconds: 0,
    currentStreakDays: 1,
    bestStreakDays: 1,
  },
};

function mapProfileRow(row: {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  role: string | null;
  status: string | null;
  created_at: string | null;
}): UserProfile {
  return {
    userId: row.id,
    username: row.username,
    displayName: row.display_name || row.username,
    avatarUrl: row.avatar_url || undefined,
    bio: row.bio || undefined,
    role: (row.role === 'admin' ? 'admin' : 'user') as UserRole,
    status: (row.status === 'suspended' ? 'suspended' : 'active') as UserAccountStatus,
    createdAt: row.created_at || undefined,
    ...DEFAULT_PROFILE_KEYS,
  };
}

export async function getSessionIdentity(): Promise<SessionIdentity | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profileRow } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  return {
    user: {
      id: user.id,
      email: user.email || '',
      createdAt: user.created_at || undefined,
    },
    profile: profileRow ? mapProfileRow(profileRow) : null,
  };
}

export function toHeaderIdentity(identity: SessionIdentity | null): HeaderIdentity | null {
  if (!identity) return null;

  const { user, profile } = identity;
  const displayName = profile?.displayName || (user.email ? user.email.split('@')[0] : 'Researcher');

  return {
    displayName,
    username: profile?.username || '',
    avatarUrl: profile?.avatarUrl,
    role: profile?.role === 'admin' ? 'admin' : profile ? 'researcher' : null,
  };
}