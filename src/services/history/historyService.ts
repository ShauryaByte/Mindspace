import { HistoryEntry } from '@/types/platform';
import { cloudHistoryService } from './cloudHistoryService';
import { createClient } from '@/lib/supabase/client';

const HISTORY_STORAGE_KEY = 'mindspace_history_entries_v1';

/**
 * Platform Experience History Service
 * Manages history entry logs for completed interactive sessions.
 * Supports local localStorage persistence for guests & offline resilience,
 * and automatic cloud synchronization for authenticated accounts.
 */
export class HistoryService {
  private static instance: HistoryService;
  private historyEntries: HistoryEntry[] = [];

  private constructor() {
    this.historyEntries = this.loadFromStorage();
  }

  public static getInstance(): HistoryService {
    if (!HistoryService.instance) {
      HistoryService.instance = new HistoryService();
    }
    return HistoryService.instance;
  }

  private loadFromStorage(): HistoryEntry[] {
    try {
      if (typeof window === 'undefined') return [];
      const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
    } catch {
      return [];
    }
  }

  private persist(): void {
    try {
      if (typeof window === 'undefined') return;
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(this.historyEntries));
    } catch {
      // Storage unavailable
    }
  }

  /**
   * Fetch all local history entries
   */
  public getLocalHistory(): HistoryEntry[] {
    return [...this.historyEntries];
  }

  /**
   * Fetch merged local & cloud history entries for user
   */
  public async fetchMergedHistory(): Promise<HistoryEntry[]> {
    const local = this.getLocalHistory();

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return local;
      }

      const cloud = await cloudHistoryService.fetchCloudSessions();

      // Deduplicate: If cloud contains a session with local_id matching a local entry, prefer cloud entry
      const cloudLocalIds = new Set<string>();
      cloud.forEach((item) => {
        const locId = item.session?.input?.local_id;
        if (typeof locId === 'string') {
          cloudLocalIds.add(locId);
        }
      });

      const uniqueLocal = local.filter((loc) => !cloudLocalIds.has(loc.id));

      const merged = [...cloud, ...uniqueLocal];
      merged.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      return merged;
    } catch {
      return local;
    }
  }

  public getHistoryForUser(userId: string): HistoryEntry[] {
    return this.historyEntries.filter((entry) => entry.userId === userId || !entry.userId);
  }

  public async getEntryByIdAsync(id: string): Promise<HistoryEntry | undefined> {
    const localMatch = this.historyEntries.find((entry) => entry.id === id);
    if (localMatch) return localMatch;

    // Check cloud if id is UUID or authenticated
    const cloudMatch = await cloudHistoryService.fetchSessionById(id);
    return cloudMatch || undefined;
  }

  public getEntryById(id: string): HistoryEntry | undefined {
    return this.historyEntries.find((entry) => entry.id === id);
  }

  public recordHistoryEntry(entry: Omit<HistoryEntry, 'id' | 'timestamp'>): HistoryEntry {
    const newEntry: HistoryEntry = {
      ...entry,
      id: `hist_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
    };

    this.historyEntries.unshift(newEntry);
    this.persist();

    // Async background cloud sync if logged in
    cloudHistoryService.saveCloudSession(newEntry).catch(() => {
      // Cloud sync failure handled silently (local copy is safe)
    });

    return newEntry;
  }

  public async deleteEntry(id: string): Promise<void> {
    this.historyEntries = this.historyEntries.filter((entry) => entry.id !== id);
    this.persist();

    await cloudHistoryService.deleteSessionById(id);
  }
}

export const historyService = HistoryService.getInstance();
