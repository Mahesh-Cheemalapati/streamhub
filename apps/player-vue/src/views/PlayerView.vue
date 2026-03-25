<template>
  <div class="player-view">
    <!-- Loading -->
    <div v-if="isLoading" class="player-view__loading">
      <loading-skeleton variant="banner" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="player-view__error">
      <p>{{ error }}</p>
      <app-button variant="secondary" @click="$router.back()">Go Back</app-button>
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
        <PlaybackControls
          :is-playing="isPlaying"
          :current-seconds="currentSeconds"
          :total-seconds="totalSeconds"
          :completion-percent="completionPercent"
          @toggle-play="togglePlay"
          @seek="seek"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import type { Title } from '@streamhub/types';
import { loadTitleBySlug } from '../services/player.service.js';
import { usePlayback } from '../composables/usePlayback.js';
import PlayerSurface from '../components/PlayerSurface.vue';
import EpisodeMeta from '../components/EpisodeMeta.vue';
import PlaybackControls from '../components/PlaybackControls.vue';

const route = useRoute();
const isLoading = ref(true);
const error = ref<string | null>(null);
const title = ref<Title | null>(null);

// Playback state — initialized after title loads
let isPlaying = ref(false);
let currentSeconds = ref(0);
let totalSeconds = ref(0);
let completionPercent = ref(0);
let play = () => {};
let pause = () => {};
let seek = (_s: number) => {};

function togglePlay() {
  if (isPlaying.value) pause();
  else play();
}

onMounted(async () => {
  const slug = route.params['slug'] as string;
  try {
    const loaded = await loadTitleBySlug(slug);
    title.value = loaded;

    // Initialize playback composable now that title is available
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
