import { atom } from 'nanostores';
import type { Title, ContentRow } from '@streamhub/types';

/** Cache of all fetched titles keyed by ID — avoids duplicate API calls. */
export const $titleCache = atom<Map<number, Title>>(new Map());

/** Cache of all content rows. */
export const $rowCache = atom<ContentRow[]>([]);

/**
 * Featured title ID per profile for the home-hero slot.
 * Keyed by profileId — cached across profile switches.
 */
export const $featuredByProfile = atom<Record<number, number>>({});

export function setTitles(titles: Title[]): void {
  const map = new Map($titleCache.get());
  for (const t of titles) map.set(t.id, t);
  $titleCache.set(map);
}

export function setTitle(title: Title): void {
  const map = new Map($titleCache.get());
  map.set(title.id, title);
  $titleCache.set(map);
}

export function setRows(rows: ContentRow[]): void {
  $rowCache.set(rows);
}

export function getTitleFromCache(id: number): Title | undefined {
  return $titleCache.get().get(id);
}

export function setFeaturedTitleId(profileId: number, titleId: number): void {
  $featuredByProfile.set({ ...$featuredByProfile.get(), [profileId]: titleId });
}
