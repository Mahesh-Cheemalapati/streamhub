import { scorePace } from './pace-score.js';
import type { ScoringContext } from '../contracts/recommendation.types.js';
import type { Title, UserPreference } from '@streamhub/types';

function makeTitle(id: number, pace: Title['pace']): Title {
  return {
    id, slug: `t${id}`, title: `Title ${id}`, type: 'movie', genres: ['Action'], tags: [],
    mood: 'intense', pace, year: 2024, durationMinutes: 100, rating: 'PG-13',
    popularity: 70, criticsScore: 75, thumbnail: '', heroImage: '', synopsis: '', language: 'en',
  };
}

function makePrefs(preferredPace: string[]): UserPreference {
  return { id: 1, profileId: 1, preferredGenres: [], preferredMoods: [], preferredPace, dislikedGenres: [] };
}

function ctx(
  candidate: Title,
  seedTitles: Title[] = [],
  preferences: UserPreference | null = null,
): ScoringContext {
  return { candidate, seedTitles, watchHistory: [], preferences };
}

describe('scorePace', () => {
  it('returns 0.5 when there are no seeds and no preferences (neutral)', () => {
    expect(scorePace(ctx(makeTitle(1, 'medium')))).toBe(0.5);
  });

  it('returns 1.0 for an exact pace match with preference', () => {
    const candidate = makeTitle(1, 'fast');
    const prefs = makePrefs(['fast']);
    expect(scorePace(ctx(candidate, [], prefs))).toBe(1.0);
  });

  it('returns 0.5 for an adjacent pace match (slow ↔ medium)', () => {
    const candidate = makeTitle(1, 'medium');
    const prefs = makePrefs(['slow']);
    expect(scorePace(ctx(candidate, [], prefs))).toBe(0.5);
  });

  it('returns 0.5 for an adjacent pace match (medium ↔ fast)', () => {
    const candidate = makeTitle(1, 'fast');
    const prefs = makePrefs(['medium']);
    expect(scorePace(ctx(candidate, [], prefs))).toBe(0.5);
  });

  it('returns 0.0 for an opposite pace match (slow ↔ fast)', () => {
    const candidate = makeTitle(1, 'fast');
    const prefs = makePrefs(['slow']);
    expect(scorePace(ctx(candidate, [], prefs))).toBe(0.0);
  });

  it('returns the best score when multiple paces are preferred', () => {
    const candidate = makeTitle(1, 'fast');
    const prefs = makePrefs(['slow', 'fast']); // one exact match
    expect(scorePace(ctx(candidate, [], prefs))).toBe(1.0);
  });

  it('uses seed title paces as implicit preferences', () => {
    const seed = makeTitle(2, 'fast');
    const candidate = makeTitle(1, 'fast');
    // seed pace fast, candidate pace fast → exact match = 1.0
    expect(scorePace(ctx(candidate, [seed]))).toBe(1.0);
  });

  it('takes the best score across seeds and explicit preferences', () => {
    const seed = makeTitle(2, 'slow');   // slow seed → opposite of fast → 0
    const candidate = makeTitle(1, 'fast');
    const prefs = makePrefs(['medium']); // adjacent → 0.5
    // best score = max(0, 0.5) = 0.5
    expect(scorePace(ctx(candidate, [seed], prefs))).toBe(0.5);
  });
});
