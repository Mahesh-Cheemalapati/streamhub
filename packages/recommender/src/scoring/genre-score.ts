import type { ScoringContext } from '../contracts/recommendation.types.js';

/**
 * Score candidate based on genre overlap with seed titles and explicit preferences.
 * Weight: 0.30
 */
export function scoreGenre(ctx: ScoringContext): number {
  const seedGenres = new Set(ctx.seedTitles.flatMap(t => t.genres));
  const preferredGenres = new Set(ctx.preferences?.preferredGenres ?? []);
  const candidateGenres = ctx.candidate.genres;

  if (candidateGenres.length === 0) return 0;

  const seedOverlap = candidateGenres.filter(g => seedGenres.has(g)).length;
  const preferenceOverlap = candidateGenres.filter(g => preferredGenres.has(g)).length;

  const seedScore =
    seedGenres.size > 0 ? seedOverlap / Math.max(seedGenres.size, candidateGenres.length) : 0;
  const prefScore =
    preferredGenres.size > 0 ? preferenceOverlap / candidateGenres.length : 0;

  // Blend: seed-based similarity is primary, preference is secondary
  if (seedGenres.size > 0) {
    return 0.6 * seedScore + 0.4 * prefScore;
  }
  return prefScore;
}
