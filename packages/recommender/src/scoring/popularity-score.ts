import type { ScoringContext } from '../contracts/recommendation.types.js';

/**
 * Score candidate based on its popularity (0–100 scale normalized to 0–1).
 * Weight: 0.10
 */
export function scorePopularity(ctx: ScoringContext): number {
  return ctx.candidate.popularity / 100;
}
