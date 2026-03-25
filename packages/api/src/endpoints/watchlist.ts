import type { WatchlistEntry } from '@streamhub/types';
import { apiGet, apiPost, apiDelete } from '../client.js';

export const getWatchlist = (profileId: number): Promise<WatchlistEntry[]> =>
  apiGet<WatchlistEntry[]>(`/api/watchlist?profileId=${profileId}`);

export const addToWatchlist = (
  entry: Omit<WatchlistEntry, 'id'>,
): Promise<WatchlistEntry> => apiPost<WatchlistEntry>('/api/watchlist', entry);

export const removeFromWatchlist = (id: number): Promise<void> =>
  apiDelete(`/api/watchlist/${id}`);
