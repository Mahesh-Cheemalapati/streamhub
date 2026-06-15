import { getHomeRecommendations } from './get-home-recommendations.js';
import type { Title, UserPreference, WatchHistoryEntry } from '@streamhub/types';
import type { HomeRecommendationRequest } from './get-home-recommendations.js';

function makeTitle(id: number, overrides: Partial<Title> = {}): Title {
  return {
    id,
    slug: `title-${id}`,
    title: `Title ${id}`,
    type: 'movie',
    genres: ['Drama'],
    tags: [],
    mood: 'emotional',
    pace: 'medium',
    year: 2023,
    durationMinutes: 90,
    rating: 'PG-13',
    popularity: 60,
    criticsScore: 70,
    thumbnail: '',
    heroImage: '',
    synopsis: '',
    language: 'en',
    ...overrides,
  };
}

function makePrefs(overrides: Partial<UserPreference> = {}): UserPreference {
  return {
    id: 1,
    profileId: 1,
    preferredGenres: [],
    preferredMoods: [],
    preferredPace: [],
    dislikedGenres: [],
    ...overrides,
  };
}

function makeHistory(titleId: number, completionPercent: number, liked = true): WatchHistoryEntry {
  return {
    id: titleId,
    profileId: 1,
    titleId,
    watchedMinutes: 80,
    completionPercent,
    completed: completionPercent >= 90,
    liked,
    lastWatchedAt: new Date().toISOString(),
  };
}

// A set of candidate titles for tests
const sciFiTitle = makeTitle(10, { genres: ['Sci-Fi'], mood: 'intense', popularity: 85 });
const dramaTitle = makeTitle(20, { genres: ['Drama'], mood: 'emotional', popularity: 70 });
const actionTitle = makeTitle(30, { genres: ['Action'], mood: 'exciting', popularity: 90 });
const horrorTitle = makeTitle(40, { genres: ['Horror'], mood: 'eerie', popularity: 50 });

describe('getHomeRecommendations', () => {
  const baseRequest: HomeRecommendationRequest = {
    profileId: 1,
    context: 'home',
    seedTitleIds: [],
    candidateTitles: [sciFiTitle, dramaTitle, actionTitle, horrorTitle],
    watchHistory: [],
    preferences: null,
    limit: 10,
  };

  it('returns at most `limit` results', () => {
    const results = getHomeRecommendations({ ...baseRequest, limit: 2 });
    expect(results.length).toBeLessThanOrEqual(2);
  });

  it('excludes seed titles from the output', () => {
    const results = getHomeRecommendations({
      ...baseRequest,
      seedTitleIds: [sciFiTitle.id, dramaTitle.id],
    });
    const returnedIds = results.map(r => r.titleId);
    expect(returnedIds).not.toContain(sciFiTitle.id);
    expect(returnedIds).not.toContain(dramaTitle.id);
  });

  it('returns results with scores clamped to [0, 1]', () => {
    const results = getHomeRecommendations(baseRequest);
    results.forEach(r => {
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(1);
    });
  });

  it('returns results with at least one reason string', () => {
    const results = getHomeRecommendations(baseRequest);
    results.forEach(r => {
      expect(r.reasons.length).toBeGreaterThan(0);
    });
  });

  it('ranks results by score descending', () => {
    const results = getHomeRecommendations(baseRequest);
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1]!.score).toBeGreaterThanOrEqual(results[i]!.score);
    }
  });

  it('penalizes titles with disliked genres', () => {
    const prefs = makePrefs({ dislikedGenres: ['Horror'] });
    const withPrefs = getHomeRecommendations({ ...baseRequest, preferences: prefs });
    const withoutPrefs = getHomeRecommendations(baseRequest);

    const horrorWithPrefs = withPrefs.find(r => r.titleId === horrorTitle.id);
    const horrorWithout = withoutPrefs.find(r => r.titleId === horrorTitle.id);

    // Horror score should be lower when it's a disliked genre
    if (horrorWithPrefs && horrorWithout) {
      expect(horrorWithPrefs.score).toBeLessThan(horrorWithout.score);
    }
  });

  it('scores genre-matched candidates higher when seeds share genres', () => {
    const sciFiSeed = makeTitle(1, { genres: ['Sci-Fi'] });
    const results = getHomeRecommendations({
      ...baseRequest,
      seedTitleIds: [sciFiSeed.id],
      candidateTitles: [sciFiSeed, sciFiTitle, dramaTitle],
    });
    const sciFiResult = results.find(r => r.titleId === sciFiTitle.id);
    const dramaResult = results.find(r => r.titleId === dramaTitle.id);
    if (sciFiResult && dramaResult) {
      expect(sciFiResult.score).toBeGreaterThan(dramaResult.score);
    }
  });

  it('returns an empty array when all candidates are seeds', () => {
    const results = getHomeRecommendations({
      ...baseRequest,
      seedTitleIds: [10, 20, 30, 40],
    });
    expect(results).toHaveLength(0);
  });

  it('includes genre-based reason when genres overlap with seeds', () => {
    const seed = makeTitle(1, { genres: ['Sci-Fi'], title: 'Parallel Minds' });
    const candidate = makeTitle(10, { genres: ['Sci-Fi'] });
    const results = getHomeRecommendations({
      ...baseRequest,
      seedTitleIds: [seed.id],
      candidateTitles: [seed, candidate],
      watchHistory: [makeHistory(seed.id, 100, true)],
    });
    const result = results.find(r => r.titleId === candidate.id);
    expect(result).toBeDefined();
    expect(result!.reasons.some(r => r.toLowerCase().includes('sci-fi'))).toBe(true);
  });
});
