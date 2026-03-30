import { atom, computed } from 'nanostores';
import type { WatchlistEntry } from '@streamhub/types';
import { $currentProfile } from './current-profile.store.js';

/**
 * Watchlist entries grouped by profileId.
 * This is the source of truth — enables multi-profile caching without losing
 * data when the user switches profiles.
 */
export const $watchlistByProfile = atom<Record<number, WatchlistEntry[]>>({});

/**
 * Reactive view of the active profile's watchlist.
 * Consumers can subscribe to this directly — no profileId lookup needed.
 */
export const $watchlist = computed(
  [$watchlistByProfile, $currentProfile],
  (byProfile, profile) => (profile ? (byProfile[profile.id] ?? []) : []),
);

export function setWatchlist(profileId: number, entries: WatchlistEntry[]): void {
  $watchlistByProfile.set({ ...$watchlistByProfile.get(), [profileId]: entries });
}

export function addWatchlistItem(entry: WatchlistEntry): void {
  const current = $watchlistByProfile.get();
  const existing = current[entry.profileId] ?? [];
  $watchlistByProfile.set({ ...current, [entry.profileId]: [...existing, entry] });
}

export function removeWatchlistItem(profileId: number, entryId: number): void {
  const current = $watchlistByProfile.get();
  const entries = current[profileId] ?? [];
  $watchlistByProfile.set({ ...current, [profileId]: entries.filter(e => e.id !== entryId) });
}
