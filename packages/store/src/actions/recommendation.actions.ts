/**
 * recommendation.actions.ts
 *
 * Computes recommendations using the @streamhub/recommender package and caches
 * results in the recommendations store. Checks TTL before recomputing to avoid
 * redundant work.
 */

import { getRecommendationSeeds, getPreferences } from '@streamhub/api';
import { getHomeRecommendations } from '@streamhub/recommender';
import {
  setRecommendations,
  areRecommendationsFresh,
} from '../recommendations.store.js';
import { $watchHistory } from '../watch-history.store.js';
import { $titleCache } from '../content-cache.store.js';
import { $currentProfile } from '../current-profile.store.js';
import type { RecommendationContext } from '@streamhub/types';

export async function computeRecommendations(
  context: RecommendationContext,
  forceRefresh = false,
): Promise<void> {
  const profile = $currentProfile.get();
  if (!profile) return;

  // Skip if cache is still fresh and refresh is not forced
  if (!forceRefresh && areRecommendationsFresh(profile.id, context)) return;

  const [seeds, preferences] = await Promise.all([
    getRecommendationSeeds(profile.id, context),
    getPreferences(profile.id).catch(() => null),
  ]);

  const seed = seeds[0];
  if (!seed) return;

  const titleMap = $titleCache.get();

  const candidateTitles = seed.candidateTitleIds
    .map(id => titleMap.get(id))
    .filter((t): t is NonNullable<typeof t> => t != null);

  const watchHistory = $watchHistory.get();

  const results = getHomeRecommendations({
    profileId: profile.id,
    context,
    seedTitleIds: seed.seedTitleIds,
    candidateTitles,
    watchHistory,
    preferences,
    limit: 10,
  });

  setRecommendations(profile.id, context, results);
}
