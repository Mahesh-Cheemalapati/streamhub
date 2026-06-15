import {
  $watchlistTitleIds,
  isInWatchlist,
  getWatchlistEntry,
} from './watchlist.selectors.js';
import { $watchlistByProfile } from '../watchlist.store.js';
import { $currentProfile } from '../current-profile.store.js';
import type { Profile, WatchlistEntry } from '@streamhub/types';

const profile: Profile = { id: 1, name: 'Mahesh', avatar: 'purple', ageGroup: 'adult' };

const e1: WatchlistEntry = { id: 101, profileId: 1, titleId: 501, addedAt: '2024-01-01T00:00:00Z' };
const e2: WatchlistEntry = { id: 102, profileId: 1, titleId: 502, addedAt: '2024-01-02T00:00:00Z' };

describe('watchlist.selectors', () => {
  beforeEach(() => {
    $currentProfile.set(profile);
    $watchlistByProfile.set({ 1: [e1, e2] });
  });

  describe('$watchlistTitleIds', () => {
    it('returns a Set of title IDs in the active watchlist', () => {
      const ids = $watchlistTitleIds.get();
      expect(ids.has(501)).toBe(true);
      expect(ids.has(502)).toBe(true);
      expect(ids.size).toBe(2);
    });

    it('returns an empty Set when no profile is selected', () => {
      $currentProfile.set(null);
      expect($watchlistTitleIds.get().size).toBe(0);
    });

    it('returns an empty Set when the profile watchlist is empty', () => {
      $watchlistByProfile.set({ 1: [] });
      expect($watchlistTitleIds.get().size).toBe(0);
    });

    it('does not include title IDs from other profiles', () => {
      $watchlistByProfile.set({
        1: [e1],
        2: [{ id: 200, profileId: 2, titleId: 999, addedAt: '' }],
      });
      const ids = $watchlistTitleIds.get();
      expect(ids.has(999)).toBe(false);
    });
  });

  describe('isInWatchlist', () => {
    it('returns true for a title that is in the watchlist', () => {
      expect(isInWatchlist(501)).toBe(true);
    });

    it('returns false for a title that is not in the watchlist', () => {
      expect(isInWatchlist(999)).toBe(false);
    });
  });

  describe('getWatchlistEntry', () => {
    it('returns the entry object for a watched title', () => {
      expect(getWatchlistEntry(501)).toEqual(e1);
    });

    it('returns null for a title not in the watchlist', () => {
      expect(getWatchlistEntry(999)).toBeNull();
    });

    it('returns null when the watchlist is empty', () => {
      $watchlistByProfile.set({ 1: [] });
      expect(getWatchlistEntry(501)).toBeNull();
    });
  });
});
