import {
  $watchlist,
  $watchlistByProfile,
  setWatchlist,
  addWatchlistItem,
  removeWatchlistItem,
} from './watchlist.store.js';
import { $currentProfile } from './current-profile.store.js';
import type { Profile, WatchlistEntry } from '@streamhub/types';

const p1: Profile = { id: 1, name: 'Mahesh', avatar: 'purple', ageGroup: 'adult' };
const p2: Profile = { id: 2, name: 'Guest', avatar: 'blue', ageGroup: 'adult' };

const e1: WatchlistEntry = { id: 101, profileId: 1, titleId: 501, addedAt: '2024-01-01T00:00:00Z' };
const e2: WatchlistEntry = { id: 102, profileId: 1, titleId: 502, addedAt: '2024-01-02T00:00:00Z' };
const e3: WatchlistEntry = { id: 103, profileId: 2, titleId: 601, addedAt: '2024-01-03T00:00:00Z' };

describe('watchlist.store', () => {
  beforeEach(() => {
    $watchlistByProfile.set({});
    $currentProfile.set(null);
  });

  it('initializes with empty map', () => {
    expect($watchlistByProfile.get()).toEqual({});
  });

  it('$watchlist is empty when no profile is selected', () => {
    setWatchlist(1, [e1]);
    expect($watchlist.get()).toEqual([]);
  });

  it('$watchlist reflects the active profile entries', () => {
    setWatchlist(1, [e1, e2]);
    $currentProfile.set(p1);
    expect($watchlist.get()).toHaveLength(2);
    expect($watchlist.get()[0]).toEqual(e1);
  });

  it('$watchlist returns only the active profile entries', () => {
    setWatchlist(1, [e1, e2]);
    setWatchlist(2, [e3]);
    $currentProfile.set(p2);
    expect($watchlist.get()).toHaveLength(1);
    expect($watchlist.get()[0]).toEqual(e3);
  });

  it('setWatchlist replaces all entries for the given profile', () => {
    setWatchlist(1, [e1, e2]);
    setWatchlist(1, [e1]);
    $currentProfile.set(p1);
    expect($watchlist.get()).toHaveLength(1);
  });

  it('addWatchlistItem appends to the correct profile', () => {
    $currentProfile.set(p1);
    setWatchlist(1, [e1]);
    addWatchlistItem(e2);
    expect($watchlist.get()).toHaveLength(2);
    expect($watchlist.get()[1]).toEqual(e2);
  });

  it('removeWatchlistItem removes by entry id', () => {
    $currentProfile.set(p1);
    setWatchlist(1, [e1, e2]);
    removeWatchlistItem(1, e1.id);
    const entries = $watchlist.get();
    expect(entries).toHaveLength(1);
    expect(entries[0]).toEqual(e2);
  });

  it('removeWatchlistItem is a no-op when entry id does not exist', () => {
    $currentProfile.set(p1);
    setWatchlist(1, [e1]);
    removeWatchlistItem(1, 9999);
    expect($watchlist.get()).toHaveLength(1);
  });

  it('watchlists are isolated between profiles', () => {
    setWatchlist(1, [e1]);
    setWatchlist(2, [e3]);

    $currentProfile.set(p1);
    expect($watchlist.get().every(e => e.profileId === 1)).toBe(true);

    $currentProfile.set(p2);
    expect($watchlist.get().every(e => e.profileId === 2)).toBe(true);
  });

  it('addWatchlistItem does not affect other profiles', () => {
    setWatchlist(2, [e3]);
    addWatchlistItem(e1); // adds to profile 1

    $currentProfile.set(p2);
    expect($watchlist.get()).toHaveLength(1);
    expect($watchlist.get()[0]).toEqual(e3);
  });
});
