import { atom } from 'nanostores';
import type { WatchlistEntry } from '@streamhub/types';

/** All watchlist entries for the active profile. */
export const $watchlist = atom<WatchlistEntry[]>([]);

export function setWatchlist(entries: WatchlistEntry[]): void {
  $watchlist.set(entries);
}

export function addWatchlistItem(entry: WatchlistEntry): void {
  $watchlist.set([...$watchlist.get(), entry]);
}

export function removeWatchlistItem(id: number): void {
  $watchlist.set($watchlist.get().filter(e => e.id !== id));
}
