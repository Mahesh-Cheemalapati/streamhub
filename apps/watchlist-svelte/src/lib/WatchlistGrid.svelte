<script lang="ts">
  import type { WatchlistEntry, Title } from '@streamhub/types';

  interface WatchlistItem {
    entry: WatchlistEntry;
    title: Title | undefined;
  }

  export let items: WatchlistItem[] = [];
  export let onRemove: (entryId: number) => Promise<void>;
  export let onTitleClick: (titleId: number) => void;
</script>

<div class="watchlist-grid">
  {#each items as { entry, title } (entry.id)}
    {#if title}
      <div class="watchlist-grid__item">
        <media-card
          title-id={title.id}
          card-title={title.title}
          thumbnail={title.thumbnail}
          type={title.type}
          year={title.year}
          rating={title.rating}
          in-watchlist={true}
          on:cardClick={() => onTitleClick(title.id)}
          on:watchlistToggle={() => onRemove(entry.id)}
        />
      </div>
    {/if}
  {:else}
    <p class="watchlist-grid__empty">Your list is empty.</p>
  {/each}
</div>
