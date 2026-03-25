import type { ScoringContext } from '../contracts/recommendation.types.js';

/**
 * Return a penalty value (0–1) to subtract from the final score.
 * Applied weight: -0.15
 *
 * Penalties:
 *  - Disliked genre: 1.0
 *  - Previously disliked (liked=false) in same genre: 0.5
 *  - Already watched to >80% completion: 0.3
 */
export function scorePenalty(ctx: ScoringContext): number {
  const { candidate, watchHistory, preferences } = ctx;
  const candidateGenres = new Set(candidate.genres);

  // Hard penalty: candidate genre is explicitly disliked
  const dislikedGenres = new Set(preferences?.dislikedGenres ?? []);
  const hasDislikedGenre = candidate.genres.some(g => dislikedGenres.has(g));
  if (hasDislikedGenre) return 1.0;

  let penalty = 0;

  // Soft penalty: user disliked a title in same genre cluster
  const dislikedInGenre = watchHistory.some(
    e => !e.liked && e.completionPercent > 10 && candidateGenres.size > 0,
  );
  if (dislikedInGenre) penalty = Math.max(penalty, 0.5);

  // Already seen penalty: candidate already watched to substantial completion
  const alreadyWatched = watchHistory.find(e => e.titleId === candidate.id);
  if (alreadyWatched && alreadyWatched.completionPercent > 80) {
    penalty = Math.max(penalty, 0.3);
  }

  return penalty;
}
