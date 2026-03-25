import type { WatchHistoryEntry } from '@streamhub/types';
import { apiGet, apiPost, apiPatch } from '../client.js';

export const getWatchHistory = (profileId: number): Promise<WatchHistoryEntry[]> =>
  apiGet<WatchHistoryEntry[]>(`/api/watchHistory?profileId=${profileId}`);

export const addWatchHistoryEntry = (
  entry: Omit<WatchHistoryEntry, 'id'>,
): Promise<WatchHistoryEntry> => apiPost<WatchHistoryEntry>('/api/watchHistory', entry);

export const updateWatchHistoryEntry = (
  id: number,
  patch: Partial<WatchHistoryEntry>,
): Promise<WatchHistoryEntry> =>
  apiPatch<WatchHistoryEntry>(`/api/watchHistory/${id}`, patch);
