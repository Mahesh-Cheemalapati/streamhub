import type { Title } from './title.js';

export type RecommendationContext = 'home' | 'player' | 'watchlist';

export interface RecommendationRequest {
  profileId: number;
  context: RecommendationContext;
  seedTitleIds: number[];
  candidateTitles: Title[];
  limit?: number;
}

export interface RecommendationResult {
  titleId: number;
  score: number;
  reasons: string[];
}

export interface RecommendationSeed {
  id: number;
  profileId: number;
  context: RecommendationContext;
  seedTitleIds: number[];
  candidateTitleIds: number[];
}
