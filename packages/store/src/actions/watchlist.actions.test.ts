// vi.mock is hoisted — this runs before any imports
vi.mock('@streamhub/api', () => ({
  addToWatchlist: vi.fn(),
  removeFromWatchlist: vi.fn(),
  getWatchlist: vi.fn(),
  // other exports referenced transitively
  getTitles: vi.fn(),
  getRows: vi.fn(),
  getProfiles: vi.fn(),
  getWatchHistory: vi.fn(),
  getFeatured: vi.fn(),
  getRecommendationSeeds: vi.fn(),
  getPreferences: vi.fn(),
}));

import { addToWatchlist, removeFromWatchlist } from '@streamhub/api';
import {
  addTitleToWatchlist,
  removeTitleFromWatchlist,
  toggleWatchlist,
} from './watchlist.actions.js';
import { $watchlist, $watchlistByProfile } from '../watchlist.store.js';
import { $currentProfile } from '../current-profile.store.js';
import type { Profile, WatchlistEntry } from '@streamhub/types';

const profile: Profile = { id: 1, name: 'Mahesh', avatar: 'purple', ageGroup: 'adult' };

const confirmedEntry: WatchlistEntry = {
  id: 999,
  profileId: 1,
  titleId: 501,
  addedAt: '2024-01-01T00:00:00Z',
};

describe('watchlist.actions', () => {
  beforeEach(() => {
    $currentProfile.set(profile);
    $watchlistByProfile.set({ 1: [] });
    vi.clearAllMocks();
  });

  describe('addTitleToWatchlist', () => {
    it('optimistically adds an entry and replaces it with the server-confirmed entry', async () => {
      vi.mocked(addToWatchlist).mockResolvedValue(confirmedEntry);
      await addTitleToWatchlist(501);
      const entries = $watchlist.get();
      expect(entries).toHaveLength(1);
      expect(entries[0]).toEqual(confirmedEntry);
    });

    it('rolls back the optimistic update on API failure', async () => {
      vi.mocked(addToWatchlist).mockRejectedValue(new Error('Network error'));
      await expect(addTitleToWatchlist(501)).rejects.toThrow('Network error');
      expect($watchlist.get()).toHaveLength(0);
    });

    it('throws when no profile is selected', async () => {
      $currentProfile.set(null);
      await expect(addTitleToWatchlist(501)).rejects.toThrow();
    });

    it('calls addToWatchlist with correct profileId and titleId', async () => {
      vi.mocked(addToWatchlist).mockResolvedValue(confirmedEntry);
      await addTitleToWatchlist(501);
      expect(addToWatchlist).toHaveBeenCalledWith(
        expect.objectContaining({ profileId: 1, titleId: 501 }),
      );
    });
  });

  describe('removeTitleFromWatchlist', () => {
    it('optimistically removes the entry before the API call resolves', async () => {
      const entry: WatchlistEntry = { id: 100, profileId: 1, titleId: 501, addedAt: '' };
      $watchlistByProfile.set({ 1: [entry] });
      vi.mocked(removeFromWatchlist).mockResolvedValue(undefined);

      await removeTitleFromWatchlist(100);
      expect($watchlist.get()).toHaveLength(0);
    });

    it('rolls back on API failure', async () => {
      const entry: WatchlistEntry = { id: 100, profileId: 1, titleId: 501, addedAt: '' };
      $watchlistByProfile.set({ 1: [entry] });
      vi.mocked(removeFromWatchlist).mockRejectedValue(new Error('fail'));

      await expect(removeTitleFromWatchlist(100)).rejects.toThrow('fail');
      expect($watchlist.get()).toHaveLength(1);
    });

    it('is a no-op when the entry id does not exist', async () => {
      await removeTitleFromWatchlist(9999);
      expect(removeFromWatchlist).not.toHaveBeenCalled();
    });
  });

  describe('toggleWatchlist', () => {
    it('calls addTitleToWatchlist when the title is not in the list', async () => {
      vi.mocked(addToWatchlist).mockResolvedValue(confirmedEntry);
      await toggleWatchlist(501);
      expect(addToWatchlist).toHaveBeenCalled();
    });

    it('calls removeTitleFromWatchlist when the title is already in the list', async () => {
      const entry: WatchlistEntry = { id: 100, profileId: 1, titleId: 501, addedAt: '' };
      $watchlistByProfile.set({ 1: [entry] });
      vi.mocked(removeFromWatchlist).mockResolvedValue(undefined);

      await toggleWatchlist(501);
      expect(removeFromWatchlist).toHaveBeenCalledWith(100);
    });
  });
});
