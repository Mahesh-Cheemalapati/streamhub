import { $watchlist, $titleCache, removeTitleFromWatchlist } from '@streamhub/store';
import type { WatchlistEntry, Title } from '@streamhub/types';

export interface WatchlistItem {
  entry: WatchlistEntry;
  title: Title | undefined;
}

export function getEnrichedWatchlist(): WatchlistItem[] {
  const entries = $watchlist.get();
  const titleMap = $titleCache.get();
  return entries.map(entry => ({
    entry,
    title: titleMap.get(entry.titleId),
  }));
}

export async function removeItem(entryId: number): Promise<void> {
  await removeTitleFromWatchlist(entryId);
}
