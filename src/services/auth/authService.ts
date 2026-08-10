import { UserProfile, UserRole, UserAccountStatus } from '@/types/user';
import { createClient } from '@/lib/supabase/client';

/**
 * Shared Auth Service Layer & Supabase Auth Integration
 */
export class AuthService {
  private static instance: AuthService;

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Sign up with Email and Password via Supabase Auth
   */
  public async signUp(params: {
    email: string;
    password: string;
    username: string;
    displayName?: string;
  }) {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        data: {
          username: params.username,
          display_name: params.displayName || params.username,
        },
      },
    });

    return { data, error };
  }

  /**
   * Sign in with Email and Password via Supabase Auth
   */
  public async signIn(params: { email: string; password: string }) {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: params.email,
      password: params.password,
    });

    return { data, error };
  }

  /**
   * OAuth Readiness Helper: Sign in with Google Provider
   */
  public async signInWithGoogle(redirectTo?: string) {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectTo || `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/callback`,
      },
    });

    return { data, error };
  }

  /**
   * Sign out current user
   */
  public async signOut() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    return { error };
  }

  /**
   * Fetch authenticated user profile from Supabase profiles table.
   *
   * Returns a discriminated result so callers can distinguish:
   *   - 'found'     the profile row exists and was mapped
   *   - 'not-found' the profile row does not exist (never an auth error)
   *   - 'error'     the fetch itself failed (network / RLS / malformed row)
   *
   * A failed fetch must NEVER be conflated with a missing profile,
   * and a missing profile must NEVER be treated as a signed-out user.
   */
  public async fetchProfile(
    userId: string
  ): Promise<
    | { status: 'found'; profile: UserProfile }
    | { status: 'not-found' }
    | { status: 'error'; message: string }
  > {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      return { status: 'error', message: error.message };
    }

    if (!data) {
      return { status: 'not-found' };
    }

    return {
      status: 'found',
      profile: {
        userId: data.id,
        username: data.username,
        displayName: data.display_name || data.username,
        avatarUrl: data.avatar_url,
        bio: data.bio,
        role: data.role as UserRole,
        status: data.status as UserAccountStatus,
        createdAt: data.created_at || undefined,
        level: 1,
        totalXp: 0,
        preferences: {
          theme: 'obsidian',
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
      },
    };
  }

  /**
   * Fetch public profile information (safe columns only) via public_profiles view
   */
  public async fetchPublicProfile(userId: string): Promise<Partial<UserProfile> | null> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('public_profiles')
      .select('id, username, display_name, avatar_url, bio')
      .eq('id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return {
      userId: data.id,
      username: data.username,
      displayName: data.display_name || data.username,
      avatarUrl: data.avatar_url,
      bio: data.bio,
    };
  }
}

export const authService = AuthService.getInstance();
