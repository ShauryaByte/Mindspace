import { User, UserProfile } from '@/types/user';

/**
 * Shared Auth Service Interface & Foundation
 */
export class AuthService {
  private static instance: AuthService;

  private currentUser: User | null = {
    id: 'usr_dev_01',
    email: 'researcher@mindspace.internal',
    username: 'Lead Investigator',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  private currentProfile: UserProfile | null = {
    userId: 'usr_dev_01',
    displayName: 'Lead Investigator',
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

  public getCurrentUser(): User | null {
    return this.currentUser;
  }

  public getCurrentProfile(): UserProfile | null {
    return this.currentProfile;
  }

  public isAuthenticated(): boolean {
    return this.currentUser !== null;
  }
}

export const authService = AuthService.getInstance();
