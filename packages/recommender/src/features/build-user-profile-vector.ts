import type { WatchHistoryEntry, UserPreference, Title } from '@streamhub/types';

export interface UserProfileVector {
  /** Genre name → affinity score (0–1) derived from history + preferences */
  preferredGenres: Map<string, number>;
  /** Mood name → affinity score */
  preferredMoods: Map<string, number>;
  /** Pace name → affinity score */
  preferredPace: Map<string, number>;
  dislikedGenres: Set<string>;
  avgCompletionRate: number;
  watchedTitleIds: Set<number>;
}

/**
 * Build a weighted user profile vector from watch history and explicit preferences.
 *
 * History signals are weighted by completion rate and liked status.
 * Explicit preferences are blended in as a prior.
 */
export function buildUserProfileVector(
  history: WatchHistoryEntry[],
  preferences: UserPreference | null,
  allTitles: Title[],
): UserProfileVector {
  const titleMap = new Map(allTitles.map(t => [t.id, t]));

  // Accumulate raw genre/mood/pace counts from watch history
  const genreWeights = new Map<string, number>();
  const moodWeights = new Map<string, number>();
  const paceWeights = new Map<string, number>();
  const watchedTitleIds = new Set<number>();

  let totalWeight = 0;

  for (const entry of history) {
    const title = titleMap.get(entry.titleId);
    if (!title) continue;

    watchedTitleIds.add(entry.titleId);

    // Weight = completion pct * liked multiplier
    const likedMultiplier = entry.liked ? 1.5 : entry.liked === false ? 0.3 : 1.0;
    const weight = (entry.completionPercent / 100) * likedMultiplier;
    totalWeight += weight;

    for (const genre of title.genres) {
      genreWeights.set(genre, (genreWeights.get(genre) ?? 0) + weight);
    }
    moodWeights.set(title.mood, (moodWeights.get(title.mood) ?? 0) + weight);
    paceWeights.set(title.pace, (paceWeights.get(title.pace) ?? 0) + weight);
  }

  // Normalize history-based scores
  const normalize = (map: Map<string, number>) => {
    if (totalWeight === 0) return new Map<string, number>();
    return new Map([...map.entries()].map(([k, v]) => [k, v / totalWeight]));
  };

  const historyGenres = normalize(genreWeights);
  const historyMoods = normalize(moodWeights);
  const historyPaces = normalize(paceWeights);

  // Blend with explicit preferences (preference acts as a floor / prior)
  const blendWithPreferences = (
    historyMap: Map<string, number>,
    preferredList: string[],
    priorWeight = 0.3,
  ): Map<string, number> => {
    const result = new Map(historyMap);
    for (const item of preferredList) {
      const existing = result.get(item) ?? 0;
      result.set(item, Math.min(1, existing + priorWeight));
    }
    return result;
  };

  const preferredGenres = blendWithPreferences(
    historyGenres,
    preferences?.preferredGenres ?? [],
  );
  const preferredMoods = blendWithPreferences(
    historyMoods,
    preferences?.preferredMoods ?? [],
  );
  const preferredPace = blendWithPreferences(
    historyPaces,
    preferences?.preferredPace ?? [],
  );

  const avgCompletionRate =
    history.length > 0
      ? history.reduce((sum, e) => sum + e.completionPercent, 0) / history.length / 100
      : 0;

  return {
    preferredGenres,
    preferredMoods,
    preferredPace,
    dislikedGenres: new Set(preferences?.dislikedGenres ?? []),
    avgCompletionRate,
    watchedTitleIds,
  };
}
