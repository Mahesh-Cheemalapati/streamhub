import type { WatchHistoryEntry, Title, UserPreference } from '@streamhub/types';

/**
 * Infer implicit preferences from watch history when explicit preferences are missing
 * or as a supplement to enrich them.
 *
 * Returns a partial UserPreference derived purely from behaviour.
 */
export function inferUserPreferences(
  history: WatchHistoryEntry[],
  allTitles: Title[],
): Partial<UserPreference> {
  const titleMap = new Map(allTitles.map(t => [t.id, t]));

  const genreScore = new Map<string, number>();
  const moodScore = new Map<string, number>();
  const paceScore = new Map<string, number>();

  for (const entry of history) {
    const title = titleMap.get(entry.titleId);
    if (!title) continue;

    // Only consider entries with meaningful engagement
    if (entry.completionPercent < 20) continue;

    const weight = entry.liked ? 1.5 : entry.completionPercent / 100;

    for (const genre of title.genres) {
      genreScore.set(genre, (genreScore.get(genre) ?? 0) + weight);
    }
    moodScore.set(title.mood, (moodScore.get(title.mood) ?? 0) + weight);
    paceScore.set(title.pace, (paceScore.get(title.pace) ?? 0) + weight);
  }

  // Take top N entries for each dimension
  const topN = <T>(map: Map<T, number>, n: number): T[] =>
    [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);

  return {
    preferredGenres: topN(genreScore, 3),
    preferredMoods: topN(moodScore, 2),
    preferredPace: topN(paceScore, 2),
  };
}
