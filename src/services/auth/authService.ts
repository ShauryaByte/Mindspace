import { User, UserProfile, UserRole, UserAccountStatus } from '@/types/user';
import { createClient } from '@/lib/supabase/client';

/**
 * Shared Auth Service Layer & Supabase Auth Integration
 */
export class AuthService {
  private static instance: AuthService;

  private defaultFallbackUser: User = {
    id: 'usr_dev_01',
    email: 'researcher@mindspace.internal',
    username: 'Lead Investigator',
    role: 'user',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  private defaultFallbackProfile: UserProfile = {
    userId: 'usr_dev_01',
    displayName: 'Lead Investigator',
    role: 'user',
    status: 'active',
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
  };

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Returns current user representation (synchronous fallback for UI components)
   */
  public getCurrentUser(): User | null {
    return this.defaultFallbackUser;
  }

  /**
   * Returns current profile representation (synchronous fallback for UI components)
   */
  public getCurrentProfile(): UserProfile | null {
    return this.defaultFallbackProfile;
  }

  public isAuthenticated(): boolean {
    return true;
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
   * Fetch authenticated user profile from Supabase profiles table
   */
  public async fetchProfile(userId: string): Promise<UserProfile | null> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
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
