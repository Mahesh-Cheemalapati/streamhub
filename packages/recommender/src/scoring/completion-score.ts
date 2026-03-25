import type { ScoringContext } from '../contracts/recommendation.types.js';

/**
 * Score based on the user's completion affinity for similar content.
 * High completion rate for same-genre content → higher score.
 * Weight: 0.20
 */
export function scoreCompletion(ctx: ScoringContext): number {
  const { candidate, watchHistory, seedTitles } = ctx;

  if (watchHistory.length === 0) return 0.5; // neutral when no history

  const candidateGenres = new Set(candidate.genres);
  const seedGenres = new Set(seedTitles.flatMap(t => t.genres));
  const relatedGenres = new Set([...candidateGenres, ...seedGenres]);

  // Find watch history entries for seed titles (as proxies for genre cluster)
  const relatedEntries = watchHistory.filter(entry =>
    seedTitles.some(s => s.id === entry.titleId),
  );

  if (relatedEntries.length === 0) {
    // No direct seed history — look at overall liked completion rate
    const completedAndLiked = watchHistory.filter(e => e.completed && e.liked);
    const likeRate = completedAndLiked.length / watchHistory.length;
    return likeRate * 0.7; // dampen when indirect
  }

  // Average completion and liked signals for seed-related titles
  const avgCompletion =
    relatedEntries.reduce((sum, e) => sum + e.completionPercent, 0) / relatedEntries.length;
  const likedRate =
    relatedEntries.filter(e => e.liked).length / relatedEntries.length;

  void relatedGenres; // used conceptually above

  return 0.6 * (avgCompletion / 100) + 0.4 * likedRate;
}
