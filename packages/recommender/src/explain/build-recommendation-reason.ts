import type { Title, WatchHistoryEntry } from '@streamhub/types';

/**
 * Build human-readable reason strings for a recommendation.
 *
 * Examples:
 *   "Because you watched Parallel Minds"
 *   "Matches your interest in Sci-Fi thrillers"
 *   "Popular among titles with similar pacing"
 */
export function buildRecommendationReasons(
  candidate: Title,
  seedTitles: Title[],
  watchHistory: WatchHistoryEntry[],
  topScoringFactors: string[],
): string[] {
  const reasons: string[] = [];

  // Reason 1: Seed-based — "Because you watched X"
  const watchedSeeds = seedTitles.filter(seed =>
    watchHistory.some(h => h.titleId === seed.id && h.completionPercent > 50),
  );
  if (watchedSeeds.length > 0) {
    const seed = watchedSeeds[0]!;
    reasons.push(`Because you watched ${seed.title}`);
  }

  // Reason 2: Genre-based
  const sharedGenres = candidate.genres.filter(g =>
    seedTitles.some(s => s.genres.includes(g)),
  );
  if (sharedGenres.length > 0) {
    const genreLabel = sharedGenres.slice(0, 2).join(' & ');
    reasons.push(`Matches your interest in ${genreLabel}`);
  }

  // Reason 3: Factor-based
  for (const factor of topScoringFactors) {
    if (factor === 'popularity') {
      reasons.push('Trending with viewers like you');
    } else if (factor === 'completion') {
      reasons.push('Based on what you finish watching');
    } else if (factor === 'pace') {
      reasons.push(`Popular among titles with similar pacing`);
    } else if (factor === 'mood') {
      reasons.push(`Shares the ${candidate.mood} feel you enjoy`);
    }
    if (reasons.length >= 3) break;
  }

  // Fallback reason
  if (reasons.length === 0) {
    reasons.push(`Popular in ${candidate.genres[0] ?? 'your favourite genres'}`);
  }

  return reasons;
}
