import { rankResults } from './rank-results.js';
import type { RecommendationResult } from '@streamhub/types';

function makeResult(titleId: number, score: number): RecommendationResult {
  return { titleId, score, reasons: [] };
}

describe('rankResults', () => {
  it('sorts results by score descending', () => {
    const results = [
      makeResult(1, 0.3),
      makeResult(2, 0.9),
      makeResult(3, 0.6),
    ];
    const ranked = rankResults(results);
    expect(ranked.map(r => r.titleId)).toEqual([2, 3, 1]);
  });

  it('returns at most `limit` results (default 10)', () => {
    const results = Array.from({ length: 15 }, (_, i) => makeResult(i, i / 15));
    expect(rankResults(results)).toHaveLength(10);
  });

  it('respects a custom limit', () => {
    const results = Array.from({ length: 8 }, (_, i) => makeResult(i, i / 8));
    expect(rankResults(results, 3)).toHaveLength(3);
  });

  it('returns all results when fewer than the limit', () => {
    const results = [makeResult(1, 0.8), makeResult(2, 0.5)];
    expect(rankResults(results, 10)).toHaveLength(2);
  });

  it('does not mutate the original array', () => {
    const results = [makeResult(1, 0.3), makeResult(2, 0.9)];
    const copy = [...results];
    rankResults(results);
    expect(results).toEqual(copy);
  });

  it('returns an empty array for empty input', () => {
    expect(rankResults([])).toEqual([]);
  });

  it('returns the top-scored item first', () => {
    const results = [makeResult(1, 0.1), makeResult(2, 0.99), makeResult(3, 0.5)];
    expect(rankResults(results, 1)[0]!.titleId).toBe(2);
  });
});
