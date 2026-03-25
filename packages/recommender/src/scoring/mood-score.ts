import type { ScoringContext } from '../contracts/recommendation.types.js';

/**
 * Score candidate based on mood match with seeds and user preferences.
 * Weight: 0.15
 */
export function scoreMood(ctx: ScoringContext): number {
  const candidateMood = ctx.candidate.mood;
  const seedMoods = new Set(ctx.seedTitles.map(t => t.mood));
  const preferredMoods = new Set(ctx.preferences?.preferredMoods ?? []);

  const seedMatch = seedMoods.has(candidateMood) ? 1 : 0;
  const prefMatch = preferredMoods.size > 0 ? (preferredMoods.has(candidateMood) ? 1 : 0) : 0;

  if (seedMoods.size > 0) {
    return 0.6 * seedMatch + 0.4 * prefMatch;
  }
  return prefMatch;
}
