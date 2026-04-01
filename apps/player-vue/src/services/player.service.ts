import { getTitleBySlug, getTitleById } from '@streamhub/api';
import { $titleCache, setTitle } from '@streamhub/store';
import type { Title } from '@streamhub/types';

/**
 * Load a title by slug.
 * Checks the shared store cache first to avoid redundant API calls when the
 * app is running inside the shell (which already fetched all titles on bootstrap).
 * Populates the cache on a cache miss so subsequent lookups are instant.
 */
export async function loadTitleBySlug(slug: string): Promise<Title> {
  // Cache hit — O(n) scan, but title cache is small (<100 titles)
  const cached = Array.from($titleCache.get().values()).find(t => t.slug === slug);
  if (cached) return cached;

  const result = await getTitleBySlug(slug);
  const found = result[0];
  if (!found) throw new Error(`Title not found for slug: ${slug}`);
  setTitle(found);
  return found;
}

export async function loadTitleById(id: number): Promise<Title> {
  const cached = $titleCache.get().get(id);
  if (cached) return cached;
  const title = await getTitleById(id);
  setTitle(title);
  return title;
}
