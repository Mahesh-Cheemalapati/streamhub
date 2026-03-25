import { getTitleBySlug, getTitleById } from '@streamhub/api';
import type { Title } from '@streamhub/types';

/**
 * Load a title by its slug.
 * json-server returns an array when filtering by query param — we extract the first result.
 */
export async function loadTitleBySlug(slug: string): Promise<Title> {
  const result = await getTitleBySlug(slug);
  const found = result[0];
  if (!found) throw new Error(`Title not found for slug: ${slug}`);
  return found;
}

export async function loadTitleById(id: number): Promise<Title> {
  return getTitleById(id);
}
