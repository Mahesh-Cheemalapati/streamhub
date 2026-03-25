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

/**
 * Watchlist context weights — completion and recency weighted higher
 * since the user has already expressed interest in these types of titles.
 */
const WEIGHTS = {
  genre: 0.30,
  mood: 0.15,
  pace: 0.10,
  completion: 0.25,
  recency: 0.10,
  popularity: 0.05,
  penalty: 0.15,
} as const;

export interface WatchlistRecommendationRequest extends RecommendationRequest {
  watchHistory: WatchHistoryEntry[];
  preferences: UserPreference | null;
}

/**
 * Compute recommendations based on what's in the user's watchlist.
 * Seeds are the watchlist titles themselves.
 */
export function getWatchlistRecommendations(
  request: WatchlistRecommendationRequest,
): RecommendationResult[] {
  const { candidateTitles, seedTitleIds, watchHistory, preferences, limit = 8 } = request;

  const seedTitles = candidateTitles.filter(t => seedTitleIds.includes(t.id));
  const candidates = candidateTitles.filter(t => !seedTitleIds.includes(t.id));

  const results: RecommendationResult[] = candidates.map(candidate => {
    const ctx: ScoringContext = { candidate, seedTitles, watchHistory, preferences };

    const rawScore =
      WEIGHTS.genre * scoreGenre(ctx) +
      WEIGHTS.mood * scoreMood(ctx) +
      WEIGHTS.pace * scorePace(ctx) +
      WEIGHTS.completion * scoreCompletion(ctx) +
      WEIGHTS.recency * scoreRecency(ctx) +
      WEIGHTS.popularity * scorePopularity(ctx) -
      WEIGHTS.penalty * scorePenalty(ctx);

    const score = Math.max(0, Math.min(1, rawScore));
    const reasons = buildRecommendationReasons(candidate, seedTitles, watchHistory, [
      'genre',
      'completion',
    ]);

    return { titleId: candidate.id, score, reasons };
  });

  return rankResults(results, limit);
}
