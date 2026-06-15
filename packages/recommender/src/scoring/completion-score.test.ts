import { scoreCompletion } from './completion-score.js';
import type { ScoringContext } from '../contracts/recommendation.types.js';
import type { Title, WatchHistoryEntry } from '@streamhub/types';

function makeTitle(id: number, genres = ['Drama']): Title {
  return {
    id, slug: `t${id}`, title: `Title ${id}`, type: 'movie', genres, tags: [],
    mood: 'emotional', pace: 'medium', year: 2024, durationMinutes: 90, rating: 'PG-13',
    popularity: 60, criticsScore: 70, thumbnail: '', heroImage: '', synopsis: '', language: 'en',
  };
}

function makeHistory(titleId: number, completionPercent: number, liked = false): WatchHistoryEntry {
  return {
    id: titleId * 100,
    profileId: 1,
    titleId,
    watchedMinutes: Math.floor(completionPercent * 0.9),
    completionPercent,
    completed: completionPercent >= 90,
    liked,
    lastWatchedAt: '2024-01-01T00:00:00Z',
  };
}

function ctx(
  candidate: Title,
  seedTitles: Title[] = [],
  watchHistory: WatchHistoryEntry[] = [],
): ScoringContext {
  return { candidate, seedTitles, watchHistory, preferences: null };
}

describe('scoreCompletion', () => {
  it('returns 0.5 when there is no watch history (neutral)', () => {
    const c = makeTitle(1);
    expect(scoreCompletion(ctx(c))).toBe(0.5);
  });

  it('returns a damped score based on overall liked rate when no seed history', () => {
    const candidate = makeTitle(1);
    // 2 entries, 1 completed + liked → likeRate = 0.5 → 0.5 * 0.7 = 0.35
    const history = [
      makeHistory(10, 100, true),
      makeHistory(11, 50, false),
    ];
    const score = scoreCompletion(ctx(candidate, [], history));
    expect(score).toBeCloseTo(0.35);
  });

  it('returns 0 damped score when nothing is completed and liked', () => {
    const candidate = makeTitle(1);
    const history = [makeHistory(10, 40, false)];
    const score = scoreCompletion(ctx(candidate, [], history));
    expect(score).toBeCloseTo(0);
  });

  it('scores high when the user has fully completed and liked seed titles', () => {
    const seed = makeTitle(2);
    const candidate = makeTitle(1);
    const history = [makeHistory(2, 100, true)]; // seed entry

    // avgCompletion=100, likedRate=1 → 0.6*(100/100) + 0.4*1 = 1.0
    const score = scoreCompletion(ctx(candidate, [seed], history));
    expect(score).toBeCloseTo(1.0);
  });

  it('scores lower when seed titles were not completed or liked', () => {
    const seed = makeTitle(2);
    const candidate = makeTitle(1);
    const history = [makeHistory(2, 30, false)];

    // avgCompletion=30, likedRate=0 → 0.6*(0.3) + 0.4*0 = 0.18
    const score = scoreCompletion(ctx(candidate, [seed], history));
    expect(score).toBeCloseTo(0.18);
  });

  it('averages completion across multiple seed history entries', () => {
    const seed = makeTitle(2);
    const candidate = makeTitle(1);
    // Two entries for the same seed id
    const history = [
      makeHistory(2, 80, true),
      makeHistory(2, 60, false),
    ];
    // avgCompletion = (80+60)/2 = 70 → 0.7; likedRate = 1/2 = 0.5
    // score = 0.6*0.7 + 0.4*0.5 = 0.42 + 0.2 = 0.62
    const score = scoreCompletion(ctx(candidate, [seed], history));
    expect(score).toBeCloseTo(0.62);
  });
});
