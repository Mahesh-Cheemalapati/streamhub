import type { RecommendationResult } from '@streamhub/types';

/** Sort by score descending and return the top N results */
export function rankResults(
  results: RecommendationResult[],
  limit = 10,
): RecommendationResult[] {
  return [...results].sort((a, b) => b.score - a.score).slice(0, limit);
}
