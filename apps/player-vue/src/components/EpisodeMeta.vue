<template>
  <div class="episode-meta">
    <h1 class="episode-meta__title">{{ title.title }}</h1>

    <div class="episode-meta__badges">
      <app-badge :label="String(title.year)" />
      <app-badge :label="title.rating" variant="default" />
      <app-badge :label="title.type === 'series' ? 'Series' : 'Movie'" variant="info" />
    </div>

    <p class="episode-meta__synopsis">{{ title.synopsis }}</p>

    <div class="episode-meta__genres">
      <span
        v-for="genre in title.genres"
        :key="genre"
        class="episode-meta__genre"
      >{{ genre }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Title } from '@streamhub/types';
defineProps<{ title: Title }>();
</script>
