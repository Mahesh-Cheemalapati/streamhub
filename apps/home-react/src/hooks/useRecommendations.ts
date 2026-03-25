import { useEffect } from 'react';
import { useStore } from '@nanostores/react';
import {
  $currentProfile,
  $titleCache,
  $recommendations,
  computeRecommendations,
} from '@streamhub/store';
import type { Title, RecommendationResult } from '@streamhub/types';

export interface EnrichedRecommendation {
  result: RecommendationResult;
  title: Title;
}

/**
 * Compute and return home-page recommendations.
 * Triggers computation if not already cached or if profile changes.
 */
export function useRecommendations(): {
  recommendations: EnrichedRecommendation[];
  isLoading: boolean;
} {
  const profile = useStore($currentProfile);
  const titleCache = useStore($titleCache);
  const recommendationsMap = useStore($recommendations);

  useEffect(() => {
    if (!profile) return;
    computeRecommendations('home').catch(console.error);
  }, [profile?.id]);

  if (!profile) return { recommendations: [], isLoading: true };

  const key = `${profile.id}:home`;
  const cached = recommendationsMap.get(key);
  const results = cached?.results ?? [];

  const recommendations: EnrichedRecommendation[] = results
    .map(r => {
      const title = titleCache.get(r.titleId);
      return title ? { result: r, title } : null;
    })
    .filter((r): r is EnrichedRecommendation => r != null);

  return {
    recommendations,
    isLoading: results.length === 0,
  };
}
