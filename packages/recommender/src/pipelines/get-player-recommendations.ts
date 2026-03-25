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
 * Player context weights — genre and mood boosted for "more like this" feel.
 * The currently-playing title is the primary seed.
 */
const WEIGHTS = {
  genre: 0.35,
  mood: 0.20,
  pace: 0.10,
  completion: 0.15,
  recency: 0.05,
  popularity: 0.10,
  penalty: 0.15,
} as const;

export interface PlayerRecommendationRequest extends RecommendationRequest {
  watchHistory: WatchHistoryEntry[];
  preferences: UserPreference | null;
}

/**
 * Compute "More Like This" recommendations for the player page.
 * Seeds are centered on the currently-playing title.
 */
export function getPlayerRecommendations(
  request: PlayerRecommendationRequest,
): RecommendationResult[] {
  const { candidateTitles, seedTitleIds, watchHistory, preferences, limit = 6 } = request;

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
      'mood',
    ]);

    return { titleId: candidate.id, score, reasons };
  });

  return rankResults(results, limit);
}
