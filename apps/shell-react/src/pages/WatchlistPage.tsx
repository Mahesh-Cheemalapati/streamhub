import React from 'react';

/**
 * WatchlistPage — shell-level route for /watchlist.
 * watchlist-svelte runs on port 3004.
 */
export default function WatchlistPage() {
  return (
    <div className="page page--watchlist">
      <p className="page__mfe-note">
        Watchlist is rendered by <strong>watchlist-svelte</strong> (port 3004).
      </p>
      <div id="watchlist-mfe-root" />
    </div>
  );
}
