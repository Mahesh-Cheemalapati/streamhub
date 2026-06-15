import {
  $watchHistory,
  $watchHistoryByProfile,
  setWatchHistory,
  upsertWatchHistoryEntry,
} from './watch-history.store.js';
import { $currentProfile } from './current-profile.store.js';
import type { Profile, WatchHistoryEntry } from '@streamhub/types';

const profile: Profile = { id: 1, name: 'Mahesh', avatar: 'purple', ageGroup: 'adult' };

function makeEntry(overrides: Partial<WatchHistoryEntry> = {}): WatchHistoryEntry {
  return {
    id: 1,
    profileId: 1,
    titleId: 501,
    watchedMinutes: 60,
    completionPercent: 75,
    completed: false,
    liked: false,
    lastWatchedAt: '2024-01-01T12:00:00Z',
    ...overrides,
  };
}

describe('watch-history.store', () => {
  beforeEach(() => {
    $watchHistoryByProfile.set({});
    $currentProfile.set(null);
  });

  it('returns empty array when no profile is selected', () => {
    setWatchHistory(1, [makeEntry()]);
    expect($watchHistory.get()).toEqual([]);
  });

  it('setWatchHistory stores entries for the given profile', () => {
    const e = makeEntry();
    setWatchHistory(1, [e]);
    $currentProfile.set(profile);
    expect($watchHistory.get()).toHaveLength(1);
    expect($watchHistory.get()[0]).toEqual(e);
  });

  it('setWatchHistory replaces prior entries for the profile', () => {
    $currentProfile.set(profile);
    setWatchHistory(1, [makeEntry({ id: 1 }), makeEntry({ id: 2, titleId: 502 })]);
    setWatchHistory(1, [makeEntry({ id: 1 })]);
    expect($watchHistory.get()).toHaveLength(1);
  });

  it('upsertWatchHistoryEntry appends when entry is new', () => {
    $currentProfile.set(profile);
    setWatchHistory(1, []);
    upsertWatchHistoryEntry(1, makeEntry({ id: 1 }));
    expect($watchHistory.get()).toHaveLength(1);
  });

  it('upsertWatchHistoryEntry updates existing entry by id', () => {
    $currentProfile.set(profile);
    setWatchHistory(1, [makeEntry({ id: 1, completionPercent: 50 })]);
    upsertWatchHistoryEntry(1, makeEntry({ id: 1, completionPercent: 95, completed: true }));
    const entries = $watchHistory.get();
    expect(entries).toHaveLength(1);
    expect(entries[0]!.completionPercent).toBe(95);
    expect(entries[0]!.completed).toBe(true);
  });

  it('upsertWatchHistoryEntry does not affect other profile entries', () => {
    setWatchHistory(1, [makeEntry({ id: 1 })]);
    setWatchHistory(2, [makeEntry({ id: 2, profileId: 2 })]);
    upsertWatchHistoryEntry(1, makeEntry({ id: 1, completionPercent: 100 }));
    // profile 2 is untouched
    expect($watchHistoryByProfile.get()[2]).toHaveLength(1);
  });

  it('history is isolated between profiles', () => {
    setWatchHistory(1, [makeEntry({ profileId: 1, titleId: 501 })]);
    setWatchHistory(2, [makeEntry({ profileId: 2, titleId: 601, id: 2 })]);

    $currentProfile.set(profile);
    expect($watchHistory.get().every(e => e.profileId === 1)).toBe(true);
  });
});
