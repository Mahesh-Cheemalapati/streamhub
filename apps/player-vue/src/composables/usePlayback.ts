import { ref, computed, onUnmounted } from 'vue';
import type { Title } from '@streamhub/types';
import { recordWatchProgress } from '@streamhub/store';

/**
 * Composable that manages simulated playback state for a given title.
 *
 * Simulates real-time playback by ticking a timer every second.
 * Persists progress to the shared store when paused or on completion.
 */
export function usePlayback(title: Title) {
  const isPlaying = ref(false);
  const currentSeconds = ref(0);
  const totalSeconds = computed(() => title.durationMinutes * 60);
  const completionPercent = computed(() =>
    totalSeconds.value > 0
      ? Math.round((currentSeconds.value / totalSeconds.value) * 100)
      : 0,
  );

  let intervalId: ReturnType<typeof setInterval> | null = null;

  function play() {
    if (isPlaying.value) return;
    isPlaying.value = true;
    intervalId = setInterval(() => {
      if (currentSeconds.value < totalSeconds.value) {
        currentSeconds.value++;
      } else {
        pause();
        persistProgress(true);
      }
    }, 1000);
  }

  function pause() {
    isPlaying.value = false;
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
    persistProgress(false);
  }

  function seek(seconds: number) {
    currentSeconds.value = Math.max(0, Math.min(seconds, totalSeconds.value));
  }

  async function persistProgress(completed: boolean) {
    if (currentSeconds.value === 0) return;
    await recordWatchProgress({
      titleId: title.id,
      watchedMinutes: Math.round(currentSeconds.value / 60),
      completionPercent: completionPercent.value,
      completed,
    }).catch(console.error);
  }

  onUnmounted(() => {
    if (intervalId !== null) clearInterval(intervalId);
  });

  return {
    isPlaying,
    currentSeconds,
    totalSeconds,
    completionPercent,
    play,
    pause,
    seek,
  };
}
