import { scoreMood } from './mood-score.js';
import type { ScoringContext } from '../contracts/recommendation.types.js';
import type { Title, UserPreference } from '@streamhub/types';

function makeTitle(id: number, mood: Title['mood']): Title {
  return {
    id, slug: `t${id}`, title: `Title ${id}`, type: 'movie', genres: ['Drama'], tags: [],
    mood, pace: 'medium', year: 2024, durationMinutes: 100, rating: 'PG-13',
    popularity: 60, criticsScore: 70, thumbnail: '', heroImage: '', synopsis: '', language: 'en',
  };
}

function makePrefs(preferredMoods: string[]): UserPreference {
  return { id: 1, profileId: 1, preferredGenres: [], preferredMoods, preferredPace: [], dislikedGenres: [] };
}

function ctx(
  candidate: Title,
  seedTitles: Title[] = [],
  preferences: UserPreference | null = null,
): ScoringContext {
  return { candidate, seedTitles, watchHistory: [], preferences };
}

describe('scoreMood', () => {
  it('returns 0 when there are no seeds and no preferences', () => {
    expect(scoreMood(ctx(makeTitle(1, 'intense')))).toBe(0);
  });

  it('returns 0.6 when mood matches a seed title but no preference is set', () => {
    const seed = makeTitle(2, 'intense');
    const candidate = makeTitle(1, 'intense');
    // seedMatch=1, prefMatch=0 (no prefs) → 0.6*1 + 0.4*0 = 0.6
    expect(scoreMood(ctx(candidate, [seed]))).toBeCloseTo(0.6);
  });

  it('returns 0 when mood does not match any seed and no preferences', () => {
    const seed = makeTitle(2, 'tense');
    const candidate = makeTitle(1, 'emotional');
    expect(scoreMood(ctx(candidate, [seed]))).toBe(0);
  });

  it('returns 1.0 when mood matches both a seed and a preference', () => {
    const seed = makeTitle(2, 'intense');
    const candidate = makeTitle(1, 'intense');
    const prefs = makePrefs(['intense']);
    // 0.6*1 + 0.4*1 = 1.0
    expect(scoreMood(ctx(candidate, [seed], prefs))).toBeCloseTo(1.0);
  });

  it('returns 0.4 when mood matches preferences but not seeds', () => {
    const seed = makeTitle(2, 'tense');
    const candidate = makeTitle(1, 'intense');
    const prefs = makePrefs(['intense']);
    // seedMatch=0, prefMatch=1 → 0.6*0 + 0.4*1 = 0.4
    expect(scoreMood(ctx(candidate, [seed], prefs))).toBeCloseTo(0.4);
  });

  it('returns prefMatch when no seeds are present', () => {
    const candidate = makeTitle(1, 'emotional');
    const prefs = makePrefs(['emotional']);
    // No seeds → return prefMatch = 1
    expect(scoreMood(ctx(candidate, [], prefs))).toBe(1);
  });

  it('returns 0 when mood matches neither seeds nor preferences', () => {
    const seed = makeTitle(2, 'tense');
    const candidate = makeTitle(1, 'lighthearted');
    const prefs = makePrefs(['intense']);
    expect(scoreMood(ctx(candidate, [seed], prefs))).toBe(0);
  });
});
