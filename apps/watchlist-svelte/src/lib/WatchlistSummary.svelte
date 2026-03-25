<script lang="ts">
  export let count: number = 0;
</script>

<div class="watchlist-summary">
  <app-badge
    label="{count} {count === 1 ? 'title' : 'titles'}"
    variant="default"
  />
</div>
