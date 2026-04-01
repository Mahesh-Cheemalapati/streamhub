<script lang="ts">
  import { $currentProfile as currentProfile, $ui as ui, isInsideShell } from '@streamhub/store';
  import ProfileSelectionPage from './routes/ProfileSelectionPage.svelte';
  import WatchlistPage from './routes/WatchlistPage.svelte';

  // When embedded in the shell the profile is pushed via SH_INIT (bridge).
  // In that case skip the local profile selection screen entirely.
  const insideShell = isInsideShell();
</script>

{#if $ui.isBootstrapping}
  <div class="app-loading" role="status" aria-label="Loading…">
    <loading-skeleton variant="card" count={6} />
  </div>
{:else if !$currentProfile && !insideShell}
  <!-- Only show profile selector when running standalone -->
  <ProfileSelectionPage />
{:else}
  <WatchlistPage />
{/if}
