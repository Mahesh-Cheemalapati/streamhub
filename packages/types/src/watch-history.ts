export interface WatchHistoryEntry {
  id: number;
  profileId: number;
  titleId: number;
  watchedMinutes: number;
  completionPercent: number;
  completed: boolean;
  liked: boolean;
  /** ISO 8601 timestamp */
  lastWatchedAt: string;
}
