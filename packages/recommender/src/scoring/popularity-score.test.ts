import { scorePopularity } from './popularity-score.js';
import type { ScoringContext } from '../contracts/recommendation.types.js';
import type { Title } from '@streamhub/types';

function makeTitle(popularity: number): Title {
  return {
    id: 1, slug: 't1', title: 'Title', type: 'movie', genres: ['Drama'], tags: [],
    mood: 'emotional', pace: 'medium', year: 2024, durationMinutes: 90, rating: 'PG-13',
    popularity, criticsScore: 70, thumbnail: '', heroImage: '', synopsis: '', language: 'en',
  };
}

function ctx(candidate: Title): ScoringContext {
  return { candidate, seedTitles: [], watchHistory: [], preferences: null };
}

describe('scorePopularity', () => {
  it('returns 0 for popularity 0', () => {
    expect(scorePopularity(ctx(makeTitle(0)))).toBe(0);
  });

  it('returns 1 for popularity 100', () => {
    expect(scorePopularity(ctx(makeTitle(100)))).toBe(1);
  });

  it('returns 0.5 for popularity 50', () => {
    expect(scorePopularity(ctx(makeTitle(50)))).toBe(0.5);
  });

  it('returns 0.75 for popularity 75', () => {
    expect(scorePopularity(ctx(makeTitle(75)))).toBeCloseTo(0.75);
  });

  it('ignores seed titles and watch history (pure candidate property)', () => {
    const ctx1: ScoringContext = {
      candidate: makeTitle(80),
      seedTitles: [],
      watchHistory: [],
      preferences: null,
    };
    const ctx2: ScoringContext = {
      candidate: makeTitle(80),
      seedTitles: [makeTitle(10)],
      watchHistory: [{ id: 1, profileId: 1, titleId: 99, watchedMinutes: 60, completionPercent: 80, completed: true, liked: true, lastWatchedAt: '' }],
      preferences: null,
    };
    expect(scorePopularity(ctx1)).toBe(scorePopularity(ctx2));
  });
});
