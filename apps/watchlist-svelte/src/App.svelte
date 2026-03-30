<script lang="ts">
  import { $currentProfile as currentProfile, $ui as ui } from '@streamhub/store';
  import ProfileSelectionPage from './routes/ProfileSelectionPage.svelte';
  import WatchlistPage from './routes/WatchlistPage.svelte';
</script>

{#if $ui.isBootstrapping}
  <div class="app-loading" role="status" aria-label="Loading…">
    <loading-skeleton variant="card" count={6} />
  </div>
{:else if !$currentProfile}
  <ProfileSelectionPage />
{:else}
  <WatchlistPage />
{/if}
