import { HistoryEntry } from '@/types/platform';

const HISTORY_STORAGE_KEY = 'mindspace_history_entries_v1';

/**
 * Platform Experience History Service
 * Manages history entry logs for completed interactive sessions.
 * Entries are persisted to localStorage so they (and their stored
 * session results) survive page refreshes.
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
      // Storage unavailable (private mode / quota) — entries remain in memory only.
    }
  }

  public getHistoryForUser(userId: string): HistoryEntry[] {
    return this.historyEntries.filter((entry) => entry.userId === userId);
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
    return newEntry;
  }
}

export const historyService = HistoryService.getInstance();
