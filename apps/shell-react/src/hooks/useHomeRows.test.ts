import { renderHook } from '@testing-library/react';
import { useHomeRows } from './useHomeRows.js';
import { $rowCache, $titleCache } from '@streamhub/store';
import type { Title, ContentRow } from '@streamhub/types';

function makeTitle(id: number): Title {
  return {
    id, slug: `t${id}`, title: `Title ${id}`, type: 'movie', genres: ['Drama'], tags: [],
    mood: 'emotional', pace: 'medium', year: 2024, durationMinutes: 90, rating: 'PG-13',
    popularity: 60, criticsScore: 70, thumbnail: '', heroImage: '', synopsis: '', language: 'en',
  };
}

const row1: ContentRow = { id: 1, key: 'trending', title: 'Trending Now', titleIds: [101, 102] };
const row2: ContentRow = { id: 2, key: 'new', title: 'New Releases', titleIds: [103] };

const t101 = makeTitle(101);
const t102 = makeTitle(102);
const t103 = makeTitle(103);

beforeEach(() => {
  $rowCache.set([]);
  $titleCache.set(new Map());
});

describe('useHomeRows', () => {
  it('returns isLoading=true and empty rows when rowCache is empty', () => {
    const { result } = renderHook(() => useHomeRows());
    expect(result.current.isLoading).toBe(true);
    expect(result.current.rows).toHaveLength(0);
  });

  it('returns isLoading=false when rowCache has entries', () => {
    $rowCache.set([row1]);
    const { result } = renderHook(() => useHomeRows());
    expect(result.current.isLoading).toBe(false);
  });

  it('resolves title IDs to Title objects from the cache', () => {
    $rowCache.set([row1]);
    $titleCache.set(new Map([[101, t101], [102, t102]]));

    const { result } = renderHook(() => useHomeRows());
    expect(result.current.rows).toHaveLength(1);
    expect(result.current.rows[0]!.titles).toHaveLength(2);
    expect(result.current.rows[0]!.titles[0]).toEqual(t101);
  });

  it('omits titles whose IDs are not in the cache', () => {
    $rowCache.set([row1]);
    $titleCache.set(new Map([[101, t101]])); // 102 is missing

    const { result } = renderHook(() => useHomeRows());
    expect(result.current.rows[0]!.titles).toHaveLength(1);
    expect(result.current.rows[0]!.titles[0]!.id).toBe(101);
  });

  it('returns multiple rows in the correct order', () => {
    $rowCache.set([row1, row2]);
    $titleCache.set(new Map([[101, t101], [102, t102], [103, t103]]));

    const { result } = renderHook(() => useHomeRows());
    expect(result.current.rows).toHaveLength(2);
    expect(result.current.rows[0]!.row.key).toBe('trending');
    expect(result.current.rows[1]!.row.key).toBe('new');
  });

  it('preserves the row metadata alongside resolved titles', () => {
    $rowCache.set([row1]);
    $titleCache.set(new Map([[101, t101]]));

    const { result } = renderHook(() => useHomeRows());
    expect(result.current.rows[0]!.row).toEqual(row1);
  });
});
