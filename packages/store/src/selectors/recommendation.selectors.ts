import { $recommendations } from '../recommendations.store.js';
import { $titleCache } from '../content-cache.store.js';
import type { Title, RecommendationContext, RecommendationResult } from '@streamhub/types';

export interface EnrichedRecommendation extends RecommendationResult {
  title: Title | undefined;
}

/** Get recommendation results enriched with full title data for a given context */
export function getEnrichedRecommendations(
  profileId: number,
  context: RecommendationContext,
): EnrichedRecommendation[] {
  const key = `${profileId}:${context}`;
  const cached = $recommendations.get().get(key);
  if (!cached) return [];

  const titleMap = $titleCache.get();
  return cached.results.map(r => ({ ...r, title: titleMap.get(r.titleId) }));
}
