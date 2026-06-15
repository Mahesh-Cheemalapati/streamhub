import { scoreGenre } from './genre-score.js';
import type { ScoringContext } from '../contracts/recommendation.types.js';
import type { Title, UserPreference } from '@streamhub/types';

function makeTitle(id: number, genres: string[]): Title {
  return {
    id, slug: `t${id}`, title: `Title ${id}`, type: 'movie', genres, tags: [],
    mood: 'intense', pace: 'fast', year: 2024, durationMinutes: 120, rating: 'R',
    popularity: 80, criticsScore: 75, thumbnail: '', heroImage: '', synopsis: '', language: 'en',
  };
}

function makePrefs(preferredGenres: string[]): UserPreference {
  return { id: 1, profileId: 1, preferredGenres, preferredMoods: [], preferredPace: [], dislikedGenres: [] };
}

function ctx(
  candidate: Title,
  seedTitles: Title[] = [],
  preferences: UserPreference | null = null,
): ScoringContext {
  return { candidate, seedTitles, watchHistory: [], preferences };
}

describe('scoreGenre', () => {
  it('returns 0 when candidate has no genres', () => {
    const c = makeTitle(1, []);
    expect(scoreGenre(ctx(c, [makeTitle(2, ['Drama'])]))).toBe(0);
  });

  it('returns 0 when there are no seeds and no preferences', () => {
    expect(scoreGenre(ctx(makeTitle(1, ['Drama'])))).toBe(0);
  });

  it('returns preference score only when no seeds are present', () => {
    const candidate = makeTitle(1, ['Drama', 'Thriller']);
    // preferenceOverlap=1 (Drama), candidateGenres.length=2 → prefScore=0.5
    const score = scoreGenre(ctx(candidate, [], makePrefs(['Drama'])));
    expect(score).toBeCloseTo(0.5);
  });

  it('returns 0 when no genre overlap with seeds and no preferences', () => {
    const seed = makeTitle(2, ['Sci-Fi']);
    const candidate = makeTitle(1, ['Drama']);
    expect(scoreGenre(ctx(candidate, [seed]))).toBe(0);
  });

  it('blends 0.6 seed score + 0.4 preference score when both are present', () => {
    // seedGenres={Drama, Thriller}, candidateGenres=[Drama]
    // seedOverlap=1, seedScore=1/max(2,1)=0.5
    // preferenceOverlap=1, prefScore=1/1=1.0
    // result = 0.6*0.5 + 0.4*1.0 = 0.7
    const seed = makeTitle(2, ['Drama', 'Thriller']);
    const candidate = makeTitle(1, ['Drama']);
    expect(scoreGenre(ctx(candidate, [seed], makePrefs(['Drama'])))).toBeCloseTo(0.7);
  });

  it('uses only preference when seed genres set is empty (no seeds)', () => {
    const candidate = makeTitle(1, ['Action']);
    const score = scoreGenre(ctx(candidate, [], makePrefs(['Action'])));
    // prefScore = 1/1 = 1.0 (all candidate genres match)
    expect(score).toBeCloseTo(1.0);
  });

  it('returns max score when candidate genres fully overlap with a single-genre seed', () => {
    const seed = makeTitle(2, ['Drama']);
    const candidate = makeTitle(1, ['Drama']);
    // seedScore = 1/max(1,1)=1, prefScore=0 (no prefs) → 0.6*1 + 0.4*0 = 0.6
    expect(scoreGenre(ctx(candidate, [seed]))).toBeCloseTo(0.6);
  });

  it('returns a lower score when only some candidate genres overlap with seeds', () => {
    const seed = makeTitle(2, ['Drama', 'Thriller', 'Crime']);
    const single = makeTitle(1, ['Drama']);
    const multi = makeTitle(3, ['Drama', 'Thriller']);
    const singleScore = scoreGenre(ctx(single, [seed]));
    const multiScore = scoreGenre(ctx(multi, [seed]));
    expect(multiScore).toBeGreaterThan(singleScore);
  });
});
