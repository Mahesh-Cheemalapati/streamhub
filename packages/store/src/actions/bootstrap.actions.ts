/**
 * bootstrap.actions.ts
 *
 * Orchestrates the initial data load when the app shell starts.
 * Fetches profiles, titles, rows, and per-profile data in parallel where possible.
 * Populates all relevant stores and clears the bootstrapping flag when done.
 */

import {
  getProfiles,
  getTitles,
  getRows,
  getWatchHistory,
  getWatchlist,
} from '@streamhub/api';
import { setCurrentProfile } from '../current-profile.store.js';
import { setTitles, setRows } from '../content-cache.store.js';
import { setWatchHistory } from '../watch-history.store.js';
import { setWatchlist } from '../watchlist.store.js';
import { setBootstrapping } from '../ui.store.js';

export interface BootstrapOptions {
  /** Profile ID to activate. Defaults to the first profile. */
  profileId?: number;
}

export async function bootstrapApp(options: BootstrapOptions = {}): Promise<void> {
  setBootstrapping(true);

  try {
    // Fetch shared data in parallel
    const [profiles, titles, rows] = await Promise.all([
      getProfiles(),
      getTitles(),
      getRows(),
    ]);

    setTitles(titles);
    setRows(rows);

    // Select active profile
    const profile =
      profiles.find(p => p.id === options.profileId) ?? profiles[0];

    if (!profile) throw new Error('No profiles available from API');

    setCurrentProfile(profile);

    // Fetch profile-specific data in parallel
    const [history, watchlist] = await Promise.all([
      getWatchHistory(profile.id),
      getWatchlist(profile.id),
    ]);

    setWatchHistory(history);
    setWatchlist(watchlist);
  } finally {
    setBootstrapping(false);
  }
}
