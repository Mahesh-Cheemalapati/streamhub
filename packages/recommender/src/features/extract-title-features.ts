import type { Title } from '@streamhub/types';

const CURRENT_YEAR = 2026;
const OLDEST_RELEVANT_YEAR = 2010;

export interface TitleFeatureVector {
  titleId: number;
  genreSet: Set<string>;
  tagSet: Set<string>;
  mood: string;
  pace: string;
  /** Popularity normalized to 0–1 */
  normalizedPopularity: number;
  /** Critics score normalized to 0–1 */
  normalizedCriticsScore: number;
  /** How recent the title is (0–1, newer = higher) */
  recencyScore: number;
}

export function extractTitleFeatures(title: Title): TitleFeatureVector {
  const ageYears = Math.max(0, CURRENT_YEAR - title.year);
  const maxAge = CURRENT_YEAR - OLDEST_RELEVANT_YEAR;
  const recencyScore = Math.max(0, 1 - ageYears / maxAge);

  return {
    titleId: title.id,
    genreSet: new Set(title.genres),
    tagSet: new Set(title.tags),
    mood: title.mood,
    pace: title.pace,
    normalizedPopularity: title.popularity / 100,
    normalizedCriticsScore: title.criticsScore / 100,
    recencyScore,
  };
}
