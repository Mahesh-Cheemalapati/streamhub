import type {
  RecommendationRequest,
  RecommendationResult,
  WatchHistoryEntry,
  UserPreference,
} from '@streamhub/types';
import type { ScoringContext } from '../contracts/recommendation.types.js';
import { scoreGenre } from '../scoring/genre-score.js';
import { scoreMood } from '../scoring/mood-score.js';
import { scorePace } from '../scoring/pace-score.js';
import { scorePopularity } from '../scoring/popularity-score.js';
import { scoreRecency } from '../scoring/recency-score.js';
import { scoreCompletion } from '../scoring/completion-score.js';
import { scorePenalty } from '../scoring/penalty-score.js';
import { buildRecommendationReasons } from '../explain/build-recommendation-reason.js';
import { rankResults } from '../utils/rank-results.js';

/** Baseline weights for home recommendations (must sum to ~1.0 before penalty) */
const WEIGHTS = {
  genre: 0.30,
  mood: 0.15,
  pace: 0.10,
  completion: 0.20,
  recency: 0.10,
  popularity: 0.10,
  penalty: 0.15, // subtracted
} as const;

export interface HomeRecommendationRequest extends RecommendationRequest {
  watchHistory: WatchHistoryEntry[];
  preferences: UserPreference | null;
}

/**
 * Compute home-page recommendations by scoring all candidate titles against
 * the user's seed titles, watch history, and explicit preferences.
 *
 * Returns ranked results with human-readable explanation reasons.
 */
export function getHomeRecommendations(
  request: HomeRecommendationRequest,
): RecommendationResult[] {
  const { candidateTitles, seedTitleIds, watchHistory, preferences, limit = 10 } = request;

  const seedTitles = candidateTitles.filter(t => seedTitleIds.includes(t.id));
  // Also include seeds that might not be in candidateTitles (seeds are already watched)
  // Score only non-seed titles (we don't recommend what's already seeded)
  const candidates = candidateTitles.filter(t => !seedTitleIds.includes(t.id));

  const results: RecommendationResult[] = candidates.map(candidate => {
    const ctx: ScoringContext = { candidate, seedTitles, watchHistory, preferences };

    const genreS = scoreGenre(ctx);
    const moodS = scoreMood(ctx);
    const paceS = scorePace(ctx);
    const completionS = scoreCompletion(ctx);
    const recencyS = scoreRecency(ctx);
    const popularityS = scorePopularity(ctx);
    const penaltyS = scorePenalty(ctx);

    const rawScore =
      WEIGHTS.genre * genreS +
      WEIGHTS.mood * moodS +
      WEIGHTS.pace * paceS +
      WEIGHTS.completion * completionS +
      WEIGHTS.recency * recencyS +
      WEIGHTS.popularity * popularityS -
      WEIGHTS.penalty * penaltyS;

    const score = Math.max(0, Math.min(1, rawScore));

    // Identify top contributing factors for reason generation
    const factorScores: Array<[string, number]> = [
      ['genre', WEIGHTS.genre * genreS],
      ['mood', WEIGHTS.mood * moodS],
      ['pace', WEIGHTS.pace * paceS],
      ['completion', WEIGHTS.completion * completionS],
      ['popularity', WEIGHTS.popularity * popularityS],
    ];
    const topFactors = factorScores
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([name]) => name);

    const reasons = buildRecommendationReasons(candidate, seedTitles, watchHistory, topFactors);

    return { titleId: candidate.id, score, reasons };
  });

  return rankResults(results, limit);
}
