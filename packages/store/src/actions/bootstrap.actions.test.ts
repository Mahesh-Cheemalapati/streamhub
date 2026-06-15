vi.mock('@streamhub/api', () => ({
  getProfiles: vi.fn(),
  getTitles: vi.fn(),
  getRows: vi.fn(),
  getWatchHistory: vi.fn(),
  getWatchlist: vi.fn(),
  getFeatured: vi.fn(),
  addToWatchlist: vi.fn(),
  removeFromWatchlist: vi.fn(),
  getRecommendationSeeds: vi.fn(),
  getPreferences: vi.fn(),
}));

import { getProfiles, getTitles, getRows, getWatchHistory, getWatchlist, getFeatured } from '@streamhub/api';
import { bootstrapApp, ensureTitlesLoaded, selectProfile } from './bootstrap.actions.js';
import { $titleCache, $rowCache } from '../content-cache.store.js';
import { $currentProfile, $profiles } from '../current-profile.store.js';
import { $watchlist, $watchlistByProfile } from '../watchlist.store.js';
import { $ui } from '../ui.store.js';
import type { Profile, Title, ContentRow, WatchlistEntry, WatchHistoryEntry } from '@streamhub/types';

const profile1: Profile = { id: 1, name: 'Mahesh', avatar: 'purple', ageGroup: 'adult' };
const profile2: Profile = { id: 2, name: 'Guest', avatar: 'blue', ageGroup: 'adult' };

function makeTitle(id: number): Title {
  return {
    id, slug: `t${id}`, title: `Title ${id}`, type: 'movie', genres: ['Drama'], tags: [],
    mood: 'emotional', pace: 'medium', year: 2024, durationMinutes: 90, rating: 'PG-13',
    popularity: 60, criticsScore: 70, thumbnail: '', heroImage: '', synopsis: '', language: 'en',
  };
}

const row: ContentRow = { id: 1, key: 'trending', title: 'Trending', titleIds: [1, 2] };

describe('bootstrap.actions', () => {
  beforeEach(() => {
    $titleCache.set(new Map());
    $rowCache.set([]);
    $currentProfile.set(null);
    $profiles.set([]);
    $watchlistByProfile.set({});
    vi.clearAllMocks();
  });

  describe('ensureTitlesLoaded', () => {
    it('is a no-op when the title cache is already populated', async () => {
      $titleCache.set(new Map([[1, makeTitle(1)]]));
      await ensureTitlesLoaded();
      expect(getTitles).not.toHaveBeenCalled();
    });

    it('fetches titles and rows when the cache is empty', async () => {
      vi.mocked(getTitles).mockResolvedValue([makeTitle(1), makeTitle(2)]);
      vi.mocked(getRows).mockResolvedValue([row]);

      await ensureTitlesLoaded();

      expect(getTitles).toHaveBeenCalledOnce();
      expect(getRows).toHaveBeenCalledOnce();
      expect($titleCache.get().size).toBe(2);
      expect($rowCache.get()).toHaveLength(1);
    });
  });

  describe('bootstrapApp', () => {
    beforeEach(() => {
      vi.mocked(getProfiles).mockResolvedValue([profile1, profile2]);
      vi.mocked(getTitles).mockResolvedValue([makeTitle(1)]);
      vi.mocked(getRows).mockResolvedValue([row]);
      vi.mocked(getWatchHistory).mockResolvedValue([]);
      vi.mocked(getWatchlist).mockResolvedValue([]);
      vi.mocked(getFeatured).mockResolvedValue([]);
    });

    it('fetches profiles, titles, and rows', async () => {
      await bootstrapApp();
      expect(getProfiles).toHaveBeenCalledOnce();
      expect(getTitles).toHaveBeenCalledOnce();
      expect(getRows).toHaveBeenCalledOnce();
    });

    it('populates the profiles store', async () => {
      await bootstrapApp();
      expect($profiles.get()).toHaveLength(2);
    });

    it('populates the title and row caches', async () => {
      await bootstrapApp();
      expect($titleCache.get().size).toBe(1);
      expect($rowCache.get()).toHaveLength(1);
    });

    it('sets isBootstrapping to false when complete', async () => {
      await bootstrapApp();
      expect($ui.get().isBootstrapping).toBe(false);
    });

    it('auto-selects profile when autoSelectProfileId is provided', async () => {
      await bootstrapApp({ autoSelectProfileId: 1 });
      expect($currentProfile.get()).toEqual(profile1);
    });

    it('falls back to first profile when autoSelectProfileId does not match', async () => {
      await bootstrapApp({ autoSelectProfileId: 99 });
      expect($currentProfile.get()).toEqual(profile1);
    });

    it('does not auto-select a profile when autoSelectProfileId is omitted', async () => {
      await bootstrapApp();
      expect($currentProfile.get()).toBeNull();
    });
  });

  describe('selectProfile', () => {
    beforeEach(() => {
      $profiles.set([profile1, profile2]);
      vi.mocked(getWatchHistory).mockResolvedValue([]);
      vi.mocked(getWatchlist).mockResolvedValue([]);
      vi.mocked(getFeatured).mockResolvedValue([]);
    });

    it('sets the current profile', async () => {
      await selectProfile(2);
      expect($currentProfile.get()).toEqual(profile2);
    });

    it('loads watchlist for the selected profile', async () => {
      const entry: WatchlistEntry = { id: 1, profileId: 2, titleId: 501, addedAt: '' };
      vi.mocked(getWatchlist).mockResolvedValue([entry]);

      await selectProfile(2);

      $currentProfile.set(profile2);
      expect($watchlist.get()).toHaveLength(1);
      expect($watchlist.get()[0]).toEqual(entry);
    });

    it('throws when the profile id does not exist', async () => {
      await expect(selectProfile(999)).rejects.toThrow('Profile 999 not found');
    });
  });
});
