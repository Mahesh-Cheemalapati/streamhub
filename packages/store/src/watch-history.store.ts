import { atom } from 'nanostores';
import type { WatchHistoryEntry } from '@streamhub/types';

/** Watch history for the active profile. */
export const $watchHistory = atom<WatchHistoryEntry[]>([]);

export function setWatchHistory(entries: WatchHistoryEntry[]): void {
  $watchHistory.set(entries);
}

export function upsertWatchHistoryEntry(entry: WatchHistoryEntry): void {
  const current = $watchHistory.get();
  const existingIndex = current.findIndex(e => e.id === entry.id);
  if (existingIndex >= 0) {
    const updated = [...current];
    updated[existingIndex] = entry;
    $watchHistory.set(updated);
  } else {
    $watchHistory.set([...current, entry]);
  }
}
