<template>
  <div class="playback-controls">
    <!-- Progress bar (click to seek) -->
    <div
      class="playback-controls__progress"
      @click="onProgressClick"
      role="slider"
      :aria-valuenow="completionPercent"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-label="`Playback progress: ${completionPercent}%`"
    >
      <div
        class="playback-controls__progress-fill"
        :style="{ width: `${completionPercent}%` }"
      />
    </div>

    <div class="playback-controls__row">
      <app-button variant="primary" @click="$emit('toggle-play')">
        {{ isPlaying ? '❚❚ Pause' : '▶ Play' }}
      </app-button>

      <span class="playback-controls__time">
        {{ formatTime(currentSeconds) }} / {{ formatTime(totalSeconds) }}
      </span>

      <span class="playback-controls__completion">
        {{ completionPercent }}% complete
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  isPlaying: boolean;
  currentSeconds: number;
  totalSeconds: number;
  completionPercent: number;
}>();

const emit = defineEmits<{
  'toggle-play': [];
  seek: [seconds: number];
}>();

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function onProgressClick(e: MouseEvent) {
  const bar = e.currentTarget as HTMLElement;
  const rect = bar.getBoundingClientRect();
  const fraction = (e.clientX - rect.left) / rect.width;
  emit('seek', Math.round(fraction * props.totalSeconds));
}
</script>
