vi.stubGlobal('fetch', vi.fn());

import { getWatchlist, addToWatchlist, removeFromWatchlist } from './watchlist.js';
import type { WatchlistEntry } from '@streamhub/types';

function makeEntry(id: number, profileId = 1): WatchlistEntry {
  return { id, profileId, titleId: 500 + id, addedAt: '2024-01-01T00:00:00Z' };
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

describe('watchlist API endpoints', () => {
  describe('getWatchlist', () => {
    it('calls GET /api/watchlist?profileId=:id', async () => {
      mockOk([makeEntry(1)]);
      await getWatchlist(7);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/watchlist?profileId=7'),
        expect.any(Object),
      );
    });

    it('returns the watchlist entries', async () => {
      const entries = [makeEntry(1), makeEntry(2)];
      mockOk(entries);
      expect(await getWatchlist(1)).toEqual(entries);
    });

    it('throws on a non-ok response', async () => {
      mockError(401);
      await expect(getWatchlist(1)).rejects.toMatchObject({ status: 401 });
    });
  });

  describe('addToWatchlist', () => {
    it('calls POST /api/watchlist with the entry body', async () => {
      const payload = { profileId: 1, titleId: 501, addedAt: '2024-01-01T00:00:00Z' };
      const confirmed = makeEntry(99);
      mockOk(confirmed);

      await addToWatchlist(payload);

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/watchlist'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(payload),
        }),
      );
    });

    it('returns the server-confirmed entry', async () => {
      const confirmed = makeEntry(99);
      mockOk(confirmed);
      const result = await addToWatchlist({ profileId: 1, titleId: 501, addedAt: '' });
      expect(result).toEqual(confirmed);
    });

    it('throws on a non-ok response', async () => {
      mockError(422);
      await expect(addToWatchlist({ profileId: 1, titleId: 501, addedAt: '' }))
        .rejects.toMatchObject({ status: 422 });
    });
  });

  describe('removeFromWatchlist', () => {
    it('calls DELETE /api/watchlist/:id', async () => {
      (fetch as ReturnType<typeof vi.fn>).mockResolvedValue({ ok: true });
      await removeFromWatchlist(55);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/watchlist/55'),
        expect.objectContaining({ method: 'DELETE' }),
      );
    });

    it('throws on a non-ok response', async () => {
      mockError(404);
      await expect(removeFromWatchlist(55)).rejects.toMatchObject({ status: 404 });
    });
  });
});
