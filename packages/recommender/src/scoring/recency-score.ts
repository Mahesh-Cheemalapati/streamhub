import type { ScoringContext } from '../contracts/recommendation.types.js';

const CURRENT_YEAR = 2026;
const MAX_AGE_YEARS = 10;

/**
 * Score based on how recently the candidate was released and whether the user
 * has recently watched titles in the same genre cluster.
 * Weight: 0.10
 */
export function scoreRecency(ctx: ScoringContext): number {
  const { candidate, watchHistory, seedTitles } = ctx;

  // Release recency (newer titles score higher)
  const ageYears = Math.max(0, CURRENT_YEAR - candidate.year);
  const releaseScore = Math.max(0, 1 - ageYears / MAX_AGE_YEARS);

  // Watch recency: did the user recently watch something in this genre?
  const candidateGenres = new Set(candidate.genres);
  const seedGenres = new Set(seedTitles.flatMap(t => t.genres));
  const relatedGenres = new Set([...candidateGenres, ...seedGenres]);

  // Look for recent watch history entries that share a genre with the candidate
  // History entries are already sorted by recency in the store
  const recentThresholdMs = 14 * 24 * 60 * 60 * 1000; // 14 days
  const now = Date.now();
  const hasRecentRelatedWatch = watchHistory.some(entry => {
    const watchedAt = new Date(entry.lastWatchedAt).getTime();
    if (now - watchedAt > recentThresholdMs) return false;
    // We don't have genre data here, but seed titles serve as proxy
    return seedTitles.some(s => s.id === entry.titleId && relatedGenres.size > 0);
  });

  const watchBoost = hasRecentRelatedWatch ? 0.3 : 0;
  return Math.min(1, releaseScore + watchBoost);
}
