import { HistoryEntry } from '@/types/platform';

/**
 * Platform Experience History Service
 * Manages history entry logs for completed interactive sessions.
 */
export class HistoryService {
  private static instance: HistoryService;
  private historyEntries: HistoryEntry[] = [];

  public static getInstance(): HistoryService {
    if (!HistoryService.instance) {
      HistoryService.instance = new HistoryService();
    }
    return HistoryService.instance;
  }

  public getHistoryForUser(userId: string): HistoryEntry[] {
    return this.historyEntries.filter((entry) => entry.userId === userId);
  }

  public recordHistoryEntry(entry: Omit<HistoryEntry, 'id' | 'timestamp'>): HistoryEntry {
    const newEntry: HistoryEntry = {
      ...entry,
      id: `hist_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
    };
    this.historyEntries.unshift(newEntry);
    return newEntry;
  }
}

export const historyService = HistoryService.getInstance();
