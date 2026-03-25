import { useStore } from '@nanostores/react';
import { $rowCache, $titleCache } from '@streamhub/store';
import type { ContentRow, Title } from '@streamhub/types';

export interface ContentRowWithTitles {
  row: ContentRow;
  titles: Title[];
}

/**
 * Derive content rows with their resolved title objects from the shared store cache.
 * Avoids re-fetching — the bootstrap action populates these caches.
 */
export function useHomeRows(): { rows: ContentRowWithTitles[]; isLoading: boolean } {
  const rowCache = useStore($rowCache);
  const titleCache = useStore($titleCache);

  const rows: ContentRowWithTitles[] = rowCache.map(row => ({
    row,
    titles: row.titleIds
      .map(id => titleCache.get(id))
      .filter((t): t is Title => t != null),
  }));

  return { rows, isLoading: rowCache.length === 0 };
}
