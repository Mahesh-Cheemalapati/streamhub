import { getEnrichedRecommendations } from './recommendation.selectors.js';
import { $recommendations } from '../recommendations.store.js';
import { $titleCache } from '../content-cache.store.js';
import type { RecommendationCache } from '../recommendations.store.js';
import type { Title, RecommendationResult } from '@streamhub/types';

function makeTitle(id: number, title = `Title ${id}`): Title {
  return {
    id, slug: `title-${id}`, title, type: 'movie', genres: ['Drama'], tags: [],
    mood: 'emotional', pace: 'medium', year: 2024, durationMinutes: 100,
    rating: 'PG-13', popularity: 70, criticsScore: 80,
    thumbnail: '', heroImage: '', synopsis: '', language: 'en',
  };
}

function setCache(profileId: number, context: 'home' | 'player' | 'watchlist', results: RecommendationResult[]) {
  const key = `${profileId}:${context}`;
  const entry: RecommendationCache = { context, profileId, results, computedAt: Date.now() };
  $recommendations.set(new Map([[key, entry]]));
}

describe('recommendation.selectors', () => {
  beforeEach(() => {
    $recommendations.set(new Map());
    $titleCache.set(new Map());
  });

  it('returns empty array when no recommendations are cached', () => {
    expect(getEnrichedRecommendations(1, 'home')).toEqual([]);
  });

  it('enriches results with full title objects from the cache', () => {
    const t = makeTitle(501, 'Parallel Minds');
    $titleCache.set(new Map([[501, t]]));
    setCache(1, 'home', [{ titleId: 501, score: 0.85, reasons: ['Genre match'] }]);

    const enriched = getEnrichedRecommendations(1, 'home');
    expect(enriched).toHaveLength(1);
    expect(enriched[0]!.title).toEqual(t);
    expect(enriched[0]!.score).toBe(0.85);
    expect(enriched[0]!.reasons).toEqual(['Genre match']);
  });

  it('sets title to undefined when the title is not yet in the cache', () => {
    setCache(1, 'home', [{ titleId: 999, score: 0.5, reasons: [] }]);
    const enriched = getEnrichedRecommendations(1, 'home');
    expect(enriched[0]!.title).toBeUndefined();
  });

  it('returns results for the correct profile + context key', () => {
    setCache(1, 'home', [{ titleId: 1, score: 0.9, reasons: [] }]);
    // Different profile — should be empty
    expect(getEnrichedRecommendations(2, 'home')).toHaveLength(0);
    // Different context — should be empty
    expect(getEnrichedRecommendations(1, 'player')).toHaveLength(0);
  });

  it('preserves result order from the cache', () => {
    const results: RecommendationResult[] = [
      { titleId: 10, score: 0.9, reasons: [] },
      { titleId: 20, score: 0.7, reasons: [] },
      { titleId: 30, score: 0.5, reasons: [] },
    ];
    setCache(1, 'home', results);
    const enriched = getEnrichedRecommendations(1, 'home');
    expect(enriched.map(r => r.titleId)).toEqual([10, 20, 30]);
  });
});
