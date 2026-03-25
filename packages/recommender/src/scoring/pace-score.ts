import type { ScoringContext } from '../contracts/recommendation.types.js';

const PACE_ORDER: Record<string, number> = { slow: 0, medium: 1, fast: 2 };

/**
 * Score candidate based on pace preference alignment.
 * Exact match = 1.0, adjacent = 0.5, opposite = 0.0.
 * Weight: 0.10
 */
export function scorePace(ctx: ScoringContext): number {
  const candidatePace = ctx.candidate.pace;
  const preferredPaces = ctx.preferences?.preferredPace ?? [];
  const seedPaces = ctx.seedTitles.map(t => t.pace);

  const allPreferred = [...new Set([...preferredPaces, ...seedPaces])];
  if (allPreferred.length === 0) return 0.5; // neutral when no preference

  const candidateOrder = PACE_ORDER[candidatePace] ?? 1;

  let bestScore = 0;
  for (const pace of allPreferred) {
    const prefOrder = PACE_ORDER[pace] ?? 1;
    const distance = Math.abs(candidateOrder - prefOrder);
    const score = distance === 0 ? 1.0 : distance === 1 ? 0.5 : 0.0;
    bestScore = Math.max(bestScore, score);
  }
  return bestScore;
}
