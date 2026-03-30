import { addWatchHistoryEntry, updateWatchHistoryEntry } from '@streamhub/api';
import { upsertWatchHistoryEntry } from '../watch-history.store.js';
import { $currentProfile } from '../current-profile.store.js';

export interface UpdateProgressPayload {
  titleId: number;
  watchedMinutes: number;
  completionPercent: number;
  completed: boolean;
}

/** Record or update watch progress for the active profile. */
export async function recordWatchProgress(payload: UpdateProgressPayload): Promise<void> {
  const profile = $currentProfile.get();
  if (!profile) return;

  const confirmed = await addWatchHistoryEntry({
    profileId: profile.id,
    titleId: payload.titleId,
    watchedMinutes: payload.watchedMinutes,
    completionPercent: payload.completionPercent,
    completed: payload.completed,
    liked: false,
    lastWatchedAt: new Date().toISOString(),
  });

  upsertWatchHistoryEntry(profile.id, confirmed);
}

/** Update the liked status for a watch history entry. */
export async function setTitleLiked(entryId: number, liked: boolean): Promise<void> {
  const profile = $currentProfile.get();
  if (!profile) return;

  const confirmed = await updateWatchHistoryEntry(entryId, { liked });
  upsertWatchHistoryEntry(profile.id, confirmed);
}
