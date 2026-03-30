import { apiGet } from '../client.js';

export interface FeaturedEntry {
  id: number;
  slot: string;
  profileId: number;
  titleId: number;
}

/** Fetch featured title entries for a given profile and slot (e.g. 'home-hero'). */
export const getFeatured = (profileId: number, slot: string): Promise<FeaturedEntry[]> =>
  apiGet<FeaturedEntry[]>(
    `/api/featured?slot=${encodeURIComponent(slot)}&profileId=${profileId}`,
  );
