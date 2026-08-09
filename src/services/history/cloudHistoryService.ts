import { createClient } from '@/lib/supabase/client';
import { HistoryEntry } from '@/types/platform';

export interface CloudSessionRow {
  id: string;
  user_id: string;
  experience_id: string;
  experience_title: string;
  action: string | null;
  input_data: Record<string, unknown>;
  result_data: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export class CloudHistoryService {
  private static instance: CloudHistoryService;

  public static getInstance(): CloudHistoryService {
    if (!CloudHistoryService.instance) {
      CloudHistoryService.instance = new CloudHistoryService();
    }
    return CloudHistoryService.instance;
  }

  /**
   * Map database row to application HistoryEntry format
   */
  public mapRowToEntry(row: CloudSessionRow): HistoryEntry {
    return {
      id: row.id,
      userId: row.user_id,
      experienceId: row.experience_id,
      experienceTitle: row.experience_title,
      action: row.action || '',
      timestamp: row.created_at,
      session: {
        input: row.input_data,
        result: row.result_data,
      },
    };
  }

  /**
   * Fetch all cloud sessions for the currently authenticated user
   */
  public async fetchCloudSessions(): Promise<HistoryEntry[]> {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return [];

      const { data, error } = await supabase
        .from('history_sessions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error || !data) {
        return [];
      }

      return (data as CloudSessionRow[]).map(this.mapRowToEntry);
    } catch {
      return [];
    }
  }

  /**
   * Save a single history session to the user's cloud account
   */
  public async saveCloudSession(entry: HistoryEntry): Promise<HistoryEntry | null> {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return null;

      const inputData = {
        ...(entry.session?.input || {}),
        local_id: entry.id,
      };

      const payload = {
        user_id: user.id,
        experience_id: entry.experienceId,
        experience_title: entry.experienceTitle,
        action: entry.action,
        input_data: inputData,
        result_data: entry.session?.result || {},
        created_at: entry.timestamp || new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('history_sessions')
        .insert(payload)
        .select('*')
        .single();

      if (error || !data) {
        return null;
      }

      return this.mapRowToEntry(data as CloudSessionRow);
    } catch {
      return null;
    }
  }

  /**
   * Fetch a single session by ID owned by the currently authenticated user
   */
  public async fetchSessionById(id: string): Promise<HistoryEntry | null> {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return null;

      const { data, error } = await supabase
        .from('history_sessions')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        return null;
      }

      return this.mapRowToEntry(data as CloudSessionRow);
    } catch {
      return null;
    }
  }

  /**
   * Delete a single session owned by the authenticated user
   */
  public async deleteSessionById(id: string): Promise<boolean> {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return false;

      const { error } = await supabase
        .from('history_sessions')
        .delete()
        .eq('id', id);

      return !error;
    } catch {
      return false;
    }
  }

  /**
   * Import local history entries into cloud storage with deterministic deduplication
   */
  public async importLocalSessions(localEntries: HistoryEntry[]): Promise<{ importedCount: number; skippedCount: number }> {
    if (!Array.isArray(localEntries) || localEntries.length === 0) {
      return { importedCount: 0, skippedCount: 0 };
    }

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return { importedCount: 0, skippedCount: 0 };

      // Fetch existing cloud sessions to check for existing local_id / timestamp matches
      const { data: existingRows } = await supabase
        .from('history_sessions')
        .select('created_at, input_data');

      const existingLocalIds = new Set<string>();
      const existingTimestamps = new Set<string>();

      if (Array.isArray(existingRows)) {
        existingRows.forEach((row) => {
          if (row.created_at) existingTimestamps.add(row.created_at);
          if (row.input_data && typeof row.input_data === 'object') {
            const locId = (row.input_data as Record<string, unknown>).local_id;
            if (typeof locId === 'string') existingLocalIds.add(locId);
          }
        });
      }

      const rowsToInsert = localEntries
        .filter((entry) => {
          // Skip if already in cloud
          if (existingLocalIds.has(entry.id)) return false;
          if (entry.timestamp && existingTimestamps.has(entry.timestamp)) return false;
          return true;
        })
        .map((entry) => ({
          user_id: user.id,
          experience_id: entry.experienceId,
          experience_title: entry.experienceTitle,
          action: entry.action,
          input_data: {
            ...(entry.session?.input || {}),
            local_id: entry.id,
          },
          result_data: entry.session?.result || {},
          created_at: entry.timestamp || new Date().toISOString(),
        }));

      if (rowsToInsert.length === 0) {
        return { importedCount: 0, skippedCount: localEntries.length };
      }

      const { error } = await supabase
        .from('history_sessions')
        .insert(rowsToInsert);

      if (error) {
        return { importedCount: 0, skippedCount: 0 };
      }

      return {
        importedCount: rowsToInsert.length,
        skippedCount: localEntries.length - rowsToInsert.length,
      };
    } catch {
      return { importedCount: 0, skippedCount: 0 };
    }
  }
}

export const cloudHistoryService = CloudHistoryService.getInstance();
