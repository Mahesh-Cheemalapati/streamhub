import { atom, computed } from 'nanostores';
import type { WatchHistoryEntry } from '@streamhub/types';
import { $currentProfile } from './current-profile.store.js';

/**
 * Watch history entries grouped by profileId.
 * Retained across profile switches so switching back is instant.
 */
export const $watchHistoryByProfile = atom<Record<number, WatchHistoryEntry[]>>({});

/**
 * Reactive view of the active profile's watch history.
 */
export const $watchHistory = computed(
  [$watchHistoryByProfile, $currentProfile],
  (byProfile, profile) => (profile ? (byProfile[profile.id] ?? []) : []),
);

export function setWatchHistory(profileId: number, entries: WatchHistoryEntry[]): void {
  $watchHistoryByProfile.set({ ...$watchHistoryByProfile.get(), [profileId]: entries });
}

export function upsertWatchHistoryEntry(profileId: number, entry: WatchHistoryEntry): void {
  const current = $watchHistoryByProfile.get();
  const entries = current[profileId] ?? [];
  const idx = entries.findIndex(e => e.id === entry.id);
  const updated = idx >= 0
    ? entries.map((e, i) => (i === idx ? entry : e))
    : [...entries, entry];
  $watchHistoryByProfile.set({ ...current, [profileId]: updated });
}
