/**
 * content.selectors.ts
 *
 * Canonical read helpers for the content cache.
 * All MFEs should use these instead of reading atoms directly so that
 * the data contract stays consistent regardless of framework.
 */

import type { Title, ContentRow } from '@streamhub/types';
import { $titleCache, $rowCache } from '../content-cache.store.js';
import { $watchlist } from '../watchlist.store.js';

/** All titles as a plain array — sorted by popularity descending. */
export function getAllTitles(): Title[] {
  return Array.from($titleCache.get().values()).sort(
    (a, b) => (b.popularity ?? 0) - (a.popularity ?? 0),
  );
}

/** Resolve an array of title IDs to Title objects, preserving order. */
export function getTitlesByIds(ids: number[]): Title[] {
  const cache = $titleCache.get();
  return ids.map(id => cache.get(id)).filter((t): t is Title => t != null);
}

/**
 * Returns every content row with its titleIds resolved to Title objects.
 * Rows whose titles are not yet in the cache are included with an empty titles array.
 */
export function getRowsWithResolvedTitles(): { row: ContentRow; titles: Title[] }[] {
  const cache = $titleCache.get();
  return $rowCache.get().map(row => ({
    row,
    titles: row.titleIds
      .map(id => cache.get(id))
      .filter((t): t is Title => t != null),
  }));
}

/**
 * Titles currently in the active profile's watchlist, in the order they
 * were added (most recent last).
 * Returns an empty array when no profile is selected or the cache is empty.
 */
export function getWatchlistTitles(): Title[] {
  const cache = $titleCache.get();
  return $watchlist
    .get()
    .map(e => cache.get(e.titleId))
    .filter((t): t is Title => t != null);
}
