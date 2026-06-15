vi.stubGlobal('fetch', vi.fn());

import { getTitles, getTitleById, getTitleBySlug } from './titles.js';
import type { Title } from '@streamhub/types';

function makeTitle(id: number): Title {
  return {
    id, slug: `title-${id}`, title: `Title ${id}`, type: 'movie', genres: ['Drama'], tags: [],
    mood: 'emotional', pace: 'medium', year: 2024, durationMinutes: 90, rating: 'PG-13',
    popularity: 70, criticsScore: 75, thumbnail: '', heroImage: '', synopsis: '', language: 'en',
  };
}

function mockOk(body: unknown) {
  (fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(body),
  });
}

function mockError(status: number) {
  (fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
    ok: false,
    status,
    statusText: 'Error',
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('titles API endpoints', () => {
  describe('getTitles', () => {
    it('calls GET /api/titles', async () => {
      const titles = [makeTitle(1), makeTitle(2)];
      mockOk(titles);

      const result = await getTitles();
      expect(result).toEqual(titles);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/titles'),
        expect.any(Object),
      );
    });

    it('throws on a non-ok response', async () => {
      mockError(500);
      await expect(getTitles()).rejects.toMatchObject({ status: 500 });
    });
  });

  describe('getTitleById', () => {
    it('calls GET /api/titles/:id', async () => {
      const title = makeTitle(42);
      mockOk(title);

      const result = await getTitleById(42);
      expect(result).toEqual(title);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/titles/42'),
        expect.any(Object),
      );
    });

    it('throws on 404', async () => {
      mockError(404);
      await expect(getTitleById(99)).rejects.toMatchObject({ status: 404 });
    });
  });

  describe('getTitleBySlug', () => {
    it('calls GET /api/titles?slug=... (URL-encoded)', async () => {
      const titles = [makeTitle(1)];
      mockOk(titles);

      const result = await getTitleBySlug('parallel-minds');
      expect(result).toEqual(titles);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('slug=parallel-minds'),
        expect.any(Object),
      );
    });

    it('encodes special characters in the slug', async () => {
      mockOk([]);
      await getTitleBySlug('a b&c');
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('slug=a%20b%26c'),
        expect.any(Object),
      );
    });
  });
});
