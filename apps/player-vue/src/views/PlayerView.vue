<template>
  <div class="player-view">
    <!-- Loading -->
    <div v-if="isLoading" class="player-view__loading">
      <loading-skeleton variant="banner" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="player-view__error">
      <p>{{ error }}</p>
      <app-button variant="secondary" @click="handleBack">Go Back</app-button>
    </div>

    <!-- Player -->
    <template v-else-if="title">
      <PlayerSurface
        :title="title"
        :is-playing="isPlaying"
        @toggle-play="togglePlay"
      />

      <div class="player-view__info">
        <EpisodeMeta :title="title" />

        <!-- Watchlist / back actions -->
        <div class="player-view__actions">
          <app-button variant="secondary" @click="handleWatchlistToggle">
            {{ inWatchlist ? '✓ In My List' : '+ My List' }}
          </app-button>
          <app-button variant="ghost" @click="handleBack">← Back</app-button>
        </div>

        <PlaybackControls
          :is-playing="isPlaying"
          :current-seconds="currentSeconds"
          :total-seconds="totalSeconds"
          :completion-percent="completionPercent"
          @toggle-play="togglePlay"
          @seek="seek"
        />
      </div>

      <!-- More Like This -->
      <div v-if="moreLikeThis.length > 0" class="player-view__more">
        <row-title label="More Like This" />
        <div class="content-row__scroll" role="list">
          <div
            v-for="t in moreLikeThis"
            :key="t.id"
            class="content-row__item"
            role="listitem"
          >
            <media-card
              :title-id="t.id"
              :card-title="t.title"
              :thumbnail="t.thumbnail"
              :type="t.type"
              :year="t.year"
              :rating="t.rating"
              :match-score="t.matchScore"
              :is-trending="t.isTrending ?? false"
              :is-new-release="t.isNewRelease ?? false"
              :in-watchlist="watchlistIds.has(t.id)"
              :fallback-gradient="getFallbackGradient(t.genres)"
              :primary-genre="t.genres[0]"
              :mood="t.mood"
              @cardClick="onRelatedClick"
              @watchlistToggle="onRelatedWatchlistToggle"
            />
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { Title } from '@streamhub/types';
import { loadTitleBySlug } from '../services/player.service.js';
import { usePlayback } from '../composables/usePlayback.js';
import {
  $titleCache,
  $watchlistTitleIds,
  toggleWatchlist,
  notifyShellNav,
  notifyShellWatchlistChanged,
  isInsideShell,
} from '@streamhub/store';
import PlayerSurface from '../components/PlayerSurface.vue';
import EpisodeMeta from '../components/EpisodeMeta.vue';
import PlaybackControls from '../components/PlaybackControls.vue';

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

function getFallbackGradient(genres: string[]): string {
  return genres.map(g => GENRE_GRADIENTS[g]).find(Boolean) ?? 'linear-gradient(135deg, #1a1f2e, #16213e)';
}

const route = useRoute();
const router = useRouter();

const isLoading = ref(true);
const error = ref<string | null>(null);
const title = ref<Title | null>(null);

// Reactive watchlist state from shared store
const watchlistIds = ref<Set<number>>(new Set());
$watchlistTitleIds.subscribe(ids => { watchlistIds.value = new Set(ids); });

const inWatchlist = computed(() =>
  title.value ? watchlistIds.value.has(title.value.id) : false,
);

// More Like This — same genres, excluding current title
const moreLikeThis = computed((): Title[] => {
  if (!title.value) return [];
  const genres = new Set(title.value.genres);
  return Array.from($titleCache.get().values())
    .filter(t => t.id !== title.value!.id && t.genres.some(g => genres.has(g)))
    .slice(0, 10);
});

// Playback state
let isPlaying = ref(false);
let currentSeconds = ref(0);
let totalSeconds = ref(0);
let completionPercent = ref(0);
let play = () => {};
let pause = () => {};
let seek = (_s: number) => {};

function togglePlay() {
  if (isPlaying.value) pause(); else play();
}

async function handleWatchlistToggle() {
  if (!title.value) return;
  try {
    await toggleWatchlist(title.value.id);
    notifyShellWatchlistChanged();
  } catch (err) {
    console.error('[PlayerView] Watchlist toggle failed:', err);
  }
}

function handleBack() {
  if (isInsideShell()) {
    notifyShellNav('/browse');
  } else {
    router.back();
  }
}

function onRelatedClick(event: CustomEvent<number>) {
  const t = $titleCache.get().get(event.detail);
  if (!t) return;
  const path = `/player/${t.slug}`;
  if (isInsideShell()) {
    notifyShellNav(path);
  } else {
    router.push(path);
  }
}

async function onRelatedWatchlistToggle(event: CustomEvent<{ titleId: number }>) {
  try {
    await toggleWatchlist(event.detail.titleId);
    notifyShellWatchlistChanged();
  } catch (err) {
    console.error('[PlayerView] Related watchlist toggle failed:', err);
  }
}

onMounted(async () => {
  const slug = route.params['slug'] as string;
  try {
    const loaded = await loadTitleBySlug(slug);
    title.value = loaded;

    const playback = usePlayback(loaded);
    isPlaying = playback.isPlaying;
    currentSeconds = playback.currentSeconds;
    totalSeconds = playback.totalSeconds;
    completionPercent = playback.completionPercent;
    play = playback.play;
    pause = playback.pause;
    seek = playback.seek;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load title';
  } finally {
    isLoading.value = false;
  }
});
</script>
