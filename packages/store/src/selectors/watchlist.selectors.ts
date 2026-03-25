import { computed } from 'nanostores';
import { $watchlist } from '../watchlist.store.js';
import type { WatchlistEntry } from '@streamhub/types';

/** Reactive Set of titleIds in the watchlist — O(1) membership checks */
export const $watchlistTitleIds = computed(
  $watchlist,
  list => new Set(list.map(e => e.titleId)),
);

/** Check if a specific title is currently in the watchlist */
export function isInWatchlist(titleId: number): boolean {
  return $watchlistTitleIds.get().has(titleId);
}

/** Get the watchlist entry for a title, or null if not present */
export function getWatchlistEntry(titleId: number): WatchlistEntry | null {
  return $watchlist.get().find(e => e.titleId === titleId) ?? null;
}
