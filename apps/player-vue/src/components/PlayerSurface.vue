<template>
  <div
    class="player-surface"
    :class="{ 'is-playing': isPlaying }"
    @click="$emit('toggle-play')"
    role="button"
    tabindex="0"
    :aria-label="isPlaying ? `Pause ${title.title}` : `Play ${title.title}`"
    @keydown.space.prevent="$emit('toggle-play')"
    @keydown.enter.prevent="$emit('toggle-play')"
  >
    <!-- Backdrop: real image when available, genre-based gradient otherwise -->
    <div
      class="player-surface__backdrop"
      :style="backdropStyle"
    />
    <div class="player-surface__overlay">
      <transition name="fade">
        <div class="player-surface__play-icon" v-if="!isPlaying">
          ▶
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Title } from '@streamhub/types';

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

const props = defineProps<{
  title: Title;
  isPlaying: boolean;
}>();

defineEmits<{
  'toggle-play': [];
}>();

const backdropStyle = computed(() => {
  if (props.title.heroImage) {
    return { backgroundImage: `url(${props.title.heroImage})` };
  }
  const gradient =
    props.title.genres.map((g: string) => GENRE_GRADIENTS[g]).find(Boolean) ??
    'linear-gradient(135deg, #1a1f2e, #16213e)';
  return { background: gradient };
});
</script>
