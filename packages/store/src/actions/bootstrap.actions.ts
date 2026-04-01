/**
 * bootstrap.actions.ts
 *
 * Orchestrates the initial data load when the app shell starts.
 * Fetches shared data (profiles, titles, rows) and stores them.
 * Does NOT auto-select a profile — the user must choose via ProfileSelectionPage.
 * Call selectProfile(id) after the user picks their profile.
 */

import {
  getProfiles,
  getTitles,
  getRows,
  getWatchHistory,
  getWatchlist,
  getFeatured,
} from '@streamhub/api';
import {
  $profiles,
  setCurrentProfile,
  setProfiles,
} from '../current-profile.store.js';
import { $titleCache, setTitles, setRows, setFeaturedTitleId } from '../content-cache.store.js';
import { setWatchHistory } from '../watch-history.store.js';
import { setWatchlist } from '../watchlist.store.js';
import { setBootstrapping } from '../ui.store.js';

/**
 * Ensure the title + row catalogs are populated.
 * If the cache is already warm this is a no-op, making it safe to call from
 * any MFE on mount without triggering duplicate API requests.
 */
export async function ensureTitlesLoaded(): Promise<void> {
  if ($titleCache.get().size > 0) return;
  const [titles, rows] = await Promise.all([getTitles(), getRows()]);
  setTitles(titles);
  setRows(rows);
}

export interface BootstrapOptions {
  /** If set, auto-select this profile ID (standalone MFE dev mode). */
  autoSelectProfileId?: number;
}

export async function bootstrapApp(options: BootstrapOptions = {}): Promise<void> {
  setBootstrapping(true);

  try {
    const [profiles, titles, rows] = await Promise.all([
      getProfiles(),
      getTitles(),
      getRows(),
    ]);

    setTitles(titles);
    setRows(rows);
    setProfiles(profiles);

    // Auto-select only when explicitly requested (standalone MFE dev apps)
    if (options.autoSelectProfileId !== undefined) {
      const profile =
        profiles.find(p => p.id === options.autoSelectProfileId) ?? profiles[0];
      if (profile) {
        await _loadProfileData(profile.id, profiles);
        return; // _loadProfileData calls setBootstrapping(false)
      }
    }
  } finally {
    setBootstrapping(false);
  }
}

/**
 * Select a profile: set it as current and load all profile-specific data.
 * Called from ProfileSelectionPage when the user picks a tile.
 */
export async function selectProfile(profileId: number): Promise<void> {
  await _loadProfileData(profileId, $profiles.get());
}

async function _loadProfileData(
  profileId: number,
  profiles: ReturnType<typeof $profiles.get>,
): Promise<void> {
  const profile = profiles.find(p => p.id === profileId);
  if (!profile) throw new Error(`Profile ${profileId} not found`);

  setCurrentProfile(profile);

  const [history, watchlist, featured] = await Promise.all([
    getWatchHistory(profile.id),
    getWatchlist(profile.id),
    getFeatured(profile.id, 'home-hero').catch(() => []),
  ]);

  setWatchHistory(profile.id, history);
  setWatchlist(profile.id, watchlist);

  const featuredEntry = featured[0];
  if (featuredEntry) setFeaturedTitleId(profile.id, featuredEntry.titleId);

  setBootstrapping(false);
}
