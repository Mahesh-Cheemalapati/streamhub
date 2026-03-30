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
