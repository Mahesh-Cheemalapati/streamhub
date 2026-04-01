import { addToWatchlist, removeFromWatchlist } from '@streamhub/api';
import { $watchlist, addWatchlistItem, removeWatchlistItem } from '../watchlist.store.js';
import { $currentProfile } from '../current-profile.store.js';
import type { WatchlistEntry } from '@streamhub/types';

/**
 * Add a title to the active profile's watchlist.
 * Uses optimistic update — rolls back on API failure.
 */
export async function addTitleToWatchlist(titleId: number): Promise<void> {
  const profile = $currentProfile.get();
  if (!profile) throw new Error('No active profile');

  const tempEntry: WatchlistEntry = {
    id: Date.now(), // temporary client-side ID
    profileId: profile.id,
    titleId,
    addedAt: new Date().toISOString(),
  };

  // Optimistic update
  addWatchlistItem(tempEntry);

  try {
    const confirmed = await addToWatchlist({
      profileId: profile.id,
      titleId,
      addedAt: tempEntry.addedAt,
    });
    // Replace temp entry with server-confirmed entry
    removeWatchlistItem(profile.id, tempEntry.id);
    addWatchlistItem(confirmed);
  } catch (err) {
    // Rollback optimistic update
    removeWatchlistItem(profile.id, tempEntry.id);
    throw err;
  }
}

/**
 * Convenience: add if not present, remove if present.
 * Reads current state from the active profile's watchlist.
 */
export async function toggleWatchlist(titleId: number): Promise<void> {
  const inList = $watchlist.get().some(e => e.titleId === titleId);
  if (inList) {
    const entry = $watchlist.get().find(e => e.titleId === titleId);
    if (entry) await removeTitleFromWatchlist(entry.id);
  } else {
    await addTitleToWatchlist(titleId);
  }
}

/**
 * Re-fetch the active profile's watchlist from the API and sync the store.
 * Call this after an MFE reports that it changed the watchlist so the shell's
 * store stays in sync.
 */
export async function refreshWatchlist(): Promise<void> {
  const profile = $currentProfile.get();
  if (!profile) return;
  const { getWatchlist } = await import('@streamhub/api');
  const { setWatchlist } = await import('../watchlist.store.js');
  const entries = await getWatchlist(profile.id);
  setWatchlist(profile.id, entries);
}

/**
 * Remove an entry from the watchlist by its entry ID.
 * Uses optimistic update — rolls back on API failure.
 */
export async function removeTitleFromWatchlist(entryId: number): Promise<void> {
  const entries = $watchlist.get();
  const entry = entries.find(e => e.id === entryId);
  if (!entry) return;

  // Optimistic removal
  removeWatchlistItem(entry.profileId, entryId);

  try {
    await removeFromWatchlist(entryId);
  } catch (err) {
    // Rollback
    addWatchlistItem(entry);
    throw err;
  }
}
