import { scorePenalty } from './penalty-score.js';
import type { ScoringContext } from '../contracts/recommendation.types.js';
import type { Title, UserPreference, WatchHistoryEntry } from '@streamhub/types';

function makeTitle(id: number, genres = ['Drama']): Title {
  return {
    id, slug: `t${id}`, title: `Title ${id}`, type: 'movie', genres, tags: [],
    mood: 'emotional', pace: 'medium', year: 2024, durationMinutes: 90, rating: 'PG-13',
    popularity: 60, criticsScore: 70, thumbnail: '', heroImage: '', synopsis: '', language: 'en',
  };
}

function makePrefs(dislikedGenres: string[]): UserPreference {
  return { id: 1, profileId: 1, preferredGenres: [], preferredMoods: [], preferredPace: [], dislikedGenres };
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
    lastWatchedAt: '2024-01-01T00:00:00Z',
  };
}

function ctx(
  candidate: Title,
  watchHistory: WatchHistoryEntry[] = [],
  preferences: UserPreference | null = null,
): ScoringContext {
  return { candidate, seedTitles: [], watchHistory, preferences };
}

describe('scorePenalty', () => {
  it('returns 0 for clean content with no history and no preferences', () => {
    expect(scorePenalty(ctx(makeTitle(1)))).toBe(0);
  });

  it('returns 1.0 (hard penalty) when candidate genre is explicitly disliked', () => {
    const candidate = makeTitle(1, ['Horror']);
    const prefs = makePrefs(['Horror']);
    expect(scorePenalty(ctx(candidate, [], prefs))).toBe(1.0);
  });

  it('returns 0.5 (soft penalty) when user disliked a title in a similar genre', () => {
    const candidate = makeTitle(1, ['Drama']);
    // Entry with liked=false and completion>10 triggers soft penalty
    const history = [makeHistory(99, 50, false)];
    const penalty = scorePenalty(ctx(candidate, history));
    expect(penalty).toBe(0.5);
  });

  it('returns 0.3 when candidate was already watched to >80% completion', () => {
    const candidate = makeTitle(1);
    const history = [makeHistory(candidate.id, 90, true)]; // watched, liked, 90%
    // liked=true so no disliked soft penalty; alreadyWatched=90>80 → 0.3
    const penalty = scorePenalty(ctx(candidate, history));
    expect(penalty).toBe(0.3);
  });

  it('returns max of soft penalties when multiple apply', () => {
    const candidate = makeTitle(1, ['Drama']);
    // Both disliked-in-genre (0.5) AND already-watched (0.3) apply
    const history = [
      makeHistory(99, 30, false),     // disliked other title → soft 0.5
      makeHistory(candidate.id, 85, true), // already watched candidate → 0.3
    ];
    const penalty = scorePenalty(ctx(candidate, history));
    expect(penalty).toBe(0.5); // max(0.5, 0.3)
  });

  it('hard penalty overrides soft penalties when genre is disliked', () => {
    const candidate = makeTitle(1, ['Horror']);
    const prefs = makePrefs(['Horror']);
    const history = [makeHistory(candidate.id, 85, true)];
    expect(scorePenalty(ctx(candidate, history, prefs))).toBe(1.0);
  });

  it('does not apply already-watched penalty at less than 80% completion', () => {
    const candidate = makeTitle(1);
    const history = [makeHistory(candidate.id, 79, true)];
    expect(scorePenalty(ctx(candidate, history))).toBe(0);
  });
});
