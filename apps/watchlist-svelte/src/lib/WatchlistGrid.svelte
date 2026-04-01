<script lang="ts">
  import type { WatchlistEntry, Title } from '@streamhub/types';

  interface WatchlistItem {
    entry: WatchlistEntry;
    title: Title | undefined;
  }

  export let items: WatchlistItem[] = [];
  export let onRemove: (entryId: number) => Promise<void>;
  export let onTitleClick: (titleId: number) => void;

  const GENRE_GRADIENTS: Record<string, string> = {
    'Sci-Fi':        'linear-gradient(135deg, #1a1f4b, #3b82f6)',
    'Thriller':      'linear-gradient(135deg, #1f2937, #7f1d1d)',
    'Mystery':       'linear-gradient(135deg, #0f172a, #334155)',
    'Action':        'linear-gradient(135deg, #7c2d12, #f97316)',
    'Drama':         'linear-gradient(135deg, #0f766e, #1e293b)',
    'Psychological': 'linear-gradient(135deg, #312e81, #111827)',
    'Adventure':     'linear-gradient(135deg, #065f46, #0ea5e9)',
    'Crime':         'linear-gradient(135deg, #111827, #1f2937)',
  };

  function getFallbackGradient(title: Title): string {
    return (
      title.genres.map(g => GENRE_GRADIENTS[g]).find(Boolean) ??
      'linear-gradient(135deg, #1a1f2e, #16213e)'
    );
  }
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
          match-score={title.matchScore}
          in-watchlist={true}
          fallback-gradient={getFallbackGradient(title)}
          primary-genre={title.genres[0]}
          mood={title.mood}
          on:cardClick={() => onTitleClick(title.id)}
          on:watchlistToggle={() => onRemove(entry.id)}
        />
      </div>
    {/if}
  {:else}
    <p class="watchlist-grid__empty">Your list is empty.</p>
  {/each}
</div>
