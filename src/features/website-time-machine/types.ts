/**
 * Website Time Machine Feature Types & Snapshot Interfaces
 */

export interface HistoricalSnapshot {
  id: string;
  originalUrl: string;
  timestamp: string; // e.g. "20060101120000"
  displayDate: string; // e.g. "Jan 1, 2006"
  year: number; // e.g. 2006
  month: number; // e.g. 1
  archiveUrl: string; // e.g. "https://web.archive.org/web/20060101120000/http://example.com"
  statusCode: string; // e.g. "200"
  provider: 'Internet Archive Wayback Machine';
}

export interface SnapshotQueryResult {
  domain: string;
  originalUrl: string;
  totalSnapshotsDiscovered: number;
  snapshots: HistoricalSnapshot[];
  searchedAt: string;
}

export interface ComparisonPair {
  snapshotA: HistoricalSnapshot;
  snapshotB: HistoricalSnapshot;
  timeDifferenceYears: number;
}

export interface WebsiteTimeMachineSessionSummary {
  domain: string;
  totalSnapshots: number;
  viewedSnapshotDate?: string;
  comparedSnapshotDates?: string;
  completedAt: string;
}
