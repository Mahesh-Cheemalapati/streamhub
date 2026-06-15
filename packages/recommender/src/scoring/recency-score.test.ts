import { scoreRecency } from './recency-score.js';
import type { ScoringContext } from '../contracts/recommendation.types.js';
import type { Title, WatchHistoryEntry } from '@streamhub/types';

// CURRENT_YEAR=2026, MAX_AGE_YEARS=10 (from recency-score.ts)

function makeTitle(id: number, year: number, genres = ['Sci-Fi']): Title {
  return {
    id, slug: `t${id}`, title: `Title ${id}`, type: 'movie', genres, tags: [],
    mood: 'intense', pace: 'fast', year, durationMinutes: 100, rating: 'R',
    popularity: 70, criticsScore: 75, thumbnail: '', heroImage: '', synopsis: '', language: 'en',
  };
}

function makeHistory(titleId: number, daysAgo: number): WatchHistoryEntry {
  const d = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return {
    id: titleId,
    profileId: 1,
    titleId,
    watchedMinutes: 90,
    completionPercent: 100,
    completed: true,
    liked: true,
    lastWatchedAt: d.toISOString(),
  };
}

function ctx(
  candidate: Title,
  seedTitles: Title[] = [],
  watchHistory: WatchHistoryEntry[] = [],
): ScoringContext {
  return { candidate, seedTitles, watchHistory, preferences: null };
}

describe('scoreRecency', () => {
  it('returns 1.0 for a title released in 2026 (current year)', () => {
    expect(scoreRecency(ctx(makeTitle(1, 2026)))).toBeCloseTo(1.0);
  });

  it('returns 0.0 for a title released in 2016 (10 years ago)', () => {
    // ageYears=10, releaseScore = max(0, 1 - 10/10) = 0; no watchBoost
    expect(scoreRecency(ctx(makeTitle(1, 2016)))).toBeCloseTo(0.0);
  });

  it('returns ~0.5 for a title released in 2021 (5 years ago)', () => {
    // ageYears=5, releaseScore = 1 - 5/10 = 0.5
    expect(scoreRecency(ctx(makeTitle(1, 2021)))).toBeCloseTo(0.5);
  });

  it('clamps score to 0 for titles older than 10 years', () => {
    expect(scoreRecency(ctx(makeTitle(1, 2010)))).toBe(0.0);
    expect(scoreRecency(ctx(makeTitle(1, 2000)))).toBe(0.0);
  });

  it('adds 0.3 boost when user recently watched a seed title in the same genre cluster', () => {
    const seed = makeTitle(2, 2020, ['Sci-Fi']);
    const candidate = makeTitle(1, 2021, ['Sci-Fi']);
    // releaseScore = 1 - 5/10 = 0.5; watchBoost = 0.3 → 0.8
    const history = [makeHistory(2, 5)]; // watched 5 days ago (within 14-day threshold)
    const score = scoreRecency(ctx(candidate, [seed], history));
    expect(score).toBeCloseTo(0.8);
  });

  it('does not add watch boost when recent watch is older than 14 days', () => {
    const seed = makeTitle(2, 2020);
    const candidate = makeTitle(1, 2021);
    const history = [makeHistory(2, 20)]; // 20 days ago — outside threshold
    const score = scoreRecency(ctx(candidate, [seed], history));
    expect(score).toBeCloseTo(0.5); // no boost
  });

  it('clamps combined score to 1.0 (boost on already-recent title)', () => {
    const seed = makeTitle(2, 2025);
    const candidate = makeTitle(1, 2026); // releaseScore = 1.0
    const history = [makeHistory(2, 1)];
    const score = scoreRecency(ctx(candidate, [seed], history));
    expect(score).toBeLessThanOrEqual(1.0);
    expect(score).toBeCloseTo(1.0);
  });
});
