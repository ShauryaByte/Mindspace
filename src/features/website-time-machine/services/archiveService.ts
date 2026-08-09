import { HistoricalSnapshot, SnapshotQueryResult } from '../types';

/**
 * ArchiveService Abstraction
 * Interfacing with Internet Archive Wayback Machine public APIs
 */
export class ArchiveService {
  /**
   * Safely normalizes input domain/URL into a standard URL string
   */
  public normalizeUrl(input: string): string {
    let clean = input.trim();
    if (!clean) return '';

    // Strip leading protocol for CDX search if present or ensure valid protocol
    if (!/^https?:\/\//i.test(clean)) {
      clean = `http://${clean}`;
    }

    try {
      const parsed = new URL(clean);
      return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname);
    } catch {
      return clean;
    }
  }

  /**
   * Discovers historical snapshots for a normalized URL via Wayback CDX API
   */
  public async fetchSnapshots(inputUrl: string): Promise<SnapshotQueryResult> {
    const cleanUrl = this.normalizeUrl(inputUrl);
    if (!cleanUrl) {
      throw new Error('Please enter a valid website domain or URL.');
    }

    try {
      // 1. Try Wayback CDX Search API (~1 snapshot per month collapsed over years)
      const cdxUrl = `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(
        cleanUrl
      )}&output=json&fl=timestamp,original,statuscode,digest&filter=statuscode:200&collapse=timestamp:6&limit=60`;

      const response = await fetch(cdxUrl, {
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        const rawData = await response.json();
        if (Array.isArray(rawData) && rawData.length > 1) {
          // Remove header row [timestamp, original, statuscode, digest]
          const rows = rawData.slice(1);
          const snapshots: HistoricalSnapshot[] = rows
            .map((row: string[], index: number) => {
              const [timestamp, original, statusCode] = row;
              return this.parseSnapshotRow(timestamp, original, statusCode || '200', index);
            })
            .filter((s): s is HistoricalSnapshot => s !== null);

          if (snapshots.length > 0) {
            // Sort chronologically from oldest to newest
            snapshots.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

            return {
              domain: new URL(cleanUrl).hostname,
              originalUrl: cleanUrl,
              totalSnapshotsDiscovered: snapshots.length,
              snapshots,
              searchedAt: new Date().toISOString(),
            };
          }
        }
      }
    } catch {
      // Ignore CDX failure and proceed to Availability API fallback
    }

    // 2. Fallback to Wayback Availability API
    try {
      const availUrl = `https://archive.org/wayback/available?url=${encodeURIComponent(cleanUrl)}`;
      const response = await fetch(availUrl);
      if (response.ok) {
        const data = await response.json();
        const closest = data?.archived_snapshots?.closest;
        if (closest && closest.available) {
          const snapshot = this.parseSnapshotRow(
            closest.timestamp || '20100101000000',
            closest.url ? cleanUrl : cleanUrl,
            closest.status || '200',
            0
          );
          if (snapshot) {
            return {
              domain: new URL(cleanUrl).hostname,
              originalUrl: cleanUrl,
              totalSnapshotsDiscovered: 1,
              snapshots: [snapshot],
              searchedAt: new Date().toISOString(),
            };
          }
        }
      }
    } catch {
      // Ignore Availability API error
    }

    // Empty state: No history found
    return {
      domain: cleanUrl,
      originalUrl: cleanUrl,
      totalSnapshotsDiscovered: 0,
      snapshots: [],
      searchedAt: new Date().toISOString(),
    };
  }

  /**
   * Helper parsing raw timestamp (YYYYMMDDhhmmss) into HistoricalSnapshot
   */
  private parseSnapshotRow(
    timestamp: string,
    original: string,
    statusCode: string,
    index: number
  ): HistoricalSnapshot | null {
    if (!timestamp || timestamp.length < 4) return null;

    const year = parseInt(timestamp.substring(0, 4), 10);
    const month = timestamp.length >= 6 ? parseInt(timestamp.substring(4, 6), 10) : 1;
    const day = timestamp.length >= 8 ? parseInt(timestamp.substring(6, 8), 10) : 1;

    const dateObj = new Date(Date.UTC(year, month - 1, day));
    const displayDate = dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });

    const archiveUrl = `https://web.archive.org/web/${timestamp}/${original}`;

    return {
      id: `snap_${timestamp}_${index}`,
      originalUrl: original,
      timestamp,
      displayDate,
      year,
      month,
      archiveUrl,
      statusCode,
      provider: 'Internet Archive Wayback Machine',
    };
  }
}

export const archiveService = new ArchiveService();
