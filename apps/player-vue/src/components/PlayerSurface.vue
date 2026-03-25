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
    <!-- Backdrop image acts as video placeholder -->
    <div
      class="player-surface__backdrop"
      :style="{ backgroundImage: `url(${title.heroImage})` }"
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
import type { Title } from '@streamhub/types';

defineProps<{
  title: Title;
  isPlaying: boolean;
}>();

defineEmits<{
  'toggle-play': [];
}>();
</script>
