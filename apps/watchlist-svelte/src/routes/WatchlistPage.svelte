<script lang="ts">
  import {
    $watchlist as watchlist,
    $titleCache as titleCache,
    $currentProfile as currentProfile,
    removeTitleFromWatchlist,
    notifyShellNav,
    notifyShellWatchlistChanged,
    isInsideShell,
  } from '@streamhub/store';
  import WatchlistGrid from '../lib/WatchlistGrid.svelte';
  import WatchlistSummary from '../lib/WatchlistSummary.svelte';
  import type { Title } from '@streamhub/types';

  // Derive enriched items reactively.
  // Both $watchlist and $titleCache use Svelte's $ auto-subscribe so this
  // recomputes whenever either store changes.
  $: enrichedItems = $watchlist.map(entry => ({
    entry,
    title: $titleCache.get(entry.titleId) as Title | undefined,
  }));

  async function handleRemove(entryId: number) {
    try {
      await removeTitleFromWatchlist(entryId);
      notifyShellWatchlistChanged();
    } catch (err) {
      console.error('[WatchlistPage] Remove failed:', err);
    }
  }

  function handleTitleClick(titleId: number) {
    const title = $titleCache.get(titleId);
    if (!title) return;
    const path = `/player/${title.slug}`;
    if (isInsideShell()) {
      notifyShellNav(path);
    } else {
      window.location.href = path;
    }
  }
</script>

<div class="watchlist-page">
  <header class="watchlist-page__header">
    <h1 class="watchlist-page__title">
      {$currentProfile ? `${$currentProfile.name}'s List` : 'My List'}
    </h1>
  </header>

  <WatchlistSummary count={$watchlist.length} />

  <WatchlistGrid
    items={enrichedItems}
    onRemove={handleRemove}
    onTitleClick={handleTitleClick}
  />
</div>
