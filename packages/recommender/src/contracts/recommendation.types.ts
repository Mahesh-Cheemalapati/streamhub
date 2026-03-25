import type { Title, WatchHistoryEntry, UserPreference } from '@streamhub/types';

export interface ScoringContext {
  candidate: Title;
  seedTitles: Title[];
  watchHistory: WatchHistoryEntry[];
  preferences: UserPreference | null;
}

export interface WeightedScore {
  titleId: number;
  genre: number;
  mood: number;
  pace: number;
  popularity: number;
  recency: number;
  completion: number;
  penalty: number;
  total: number;
}
