// Pipelines
export { getHomeRecommendations } from './pipelines/get-home-recommendations.js';
export { getPlayerRecommendations } from './pipelines/get-player-recommendations.js';
export { getWatchlistRecommendations } from './pipelines/get-watchlist-recommendations.js';

// Features
export { buildUserProfileVector } from './features/build-user-profile-vector.js';
export { extractTitleFeatures } from './features/extract-title-features.js';
export { inferUserPreferences } from './features/infer-user-preferences.js';

// Explanation
export { buildRecommendationReasons } from './explain/build-recommendation-reason.js';

// Scoring (exported for testing / extensibility)
export { scoreGenre } from './scoring/genre-score.js';
export { scoreMood } from './scoring/mood-score.js';
export { scorePace } from './scoring/pace-score.js';
export { scorePopularity } from './scoring/popularity-score.js';
export { scoreRecency } from './scoring/recency-score.js';
export { scoreCompletion } from './scoring/completion-score.js';
export { scorePenalty } from './scoring/penalty-score.js';

// Utils
export { normalizeScore } from './utils/normalize-score.js';
export { rankResults } from './utils/rank-results.js';

// Contracts
export type { ScoringContext, WeightedScore } from './contracts/recommendation.types.js';
export type { UserProfileVector } from './features/build-user-profile-vector.js';
export type { TitleFeatureVector } from './features/extract-title-features.js';
export type {
  HomeRecommendationRequest,
} from './pipelines/get-home-recommendations.js';
export type {
  PlayerRecommendationRequest,
} from './pipelines/get-player-recommendations.js';
export type {
  WatchlistRecommendationRequest,
} from './pipelines/get-watchlist-recommendations.js';
