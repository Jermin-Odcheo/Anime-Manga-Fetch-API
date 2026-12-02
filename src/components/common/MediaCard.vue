<script setup>
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import ScoreBadge from './ScoreBadge.vue';
import StatusBadge from './StatusBadge.vue';

const props = defineProps({
  item: { type: Object, required: true },
  rank: { type: Number, default: null },
});

const detailTo = computed(() => ({
  name: props.item.mediaType === 'manga' ? 'manga-detail' : 'anime-detail',
  params: { id: props.item.malId },
}));

const unitText = computed(() => {
  if (props.item.mediaType === 'anime') {
    return props.item.episodes ? `${props.item.episodes} ep` : null;
  }
  if (props.item.chapters) return `${props.item.chapters} ch`;
  if (props.item.volumes) return `${props.item.volumes} vol`;
  return null;
});

const typeLabel = computed(() => {
  return props.item.format || (props.item.mediaType === 'manga' ? 'MANGA' : 'ANIME');
});
</script>

<template>
  <RouterLink :to="detailTo" class="media-card" :aria-label="item.title">
    <div class="media-card__poster-wrap">
      <img
        :src="item.image"
        :alt="item.title"
        class="media-card__poster"
        loading="lazy"
      />
      <div class="media-card__top-overlay">
        <span v-if="rank" class="media-card__rank">#{{ rank }}</span>
        <ScoreBadge v-else :score="item.score" compact />
        <span class="media-card__type" :class="`media-card__type--${item.mediaType}`">
          {{ typeLabel }}
        </span>
      </div>
      <div v-if="rank" class="media-card__bottom-overlay">
        <ScoreBadge :score="item.score" compact />
      </div>
    </div>

    <div class="media-card__body">
      <h3 class="media-card__title" :title="item.title">{{ item.title }}</h3>

      <div class="media-card__meta">
        <span>{{ item.year || 'TBA' }}</span>
        <span v-if="unitText">• {{ unitText }}</span>
      </div>

      <div class="media-card__status-row">
        <StatusBadge :status="item.status" />
      </div>

      <div v-if="item.genreNames?.length" class="media-card__genres">
        <span
          v-for="genre in item.genreNames.slice(0, 2)"
          :key="genre"
          class="media-card__genre"
        >
          {{ genre }}
        </span>
      </div>
    </div>
  </RouterLink>
</template>

<style scoped>
.media-card {
  display: flex;
  flex-direction: column;
  background-color: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
}

.media-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-hover);
  border-color: rgba(255, 164, 4, 0.45);
}

.media-card:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--focus-ring);
}

.media-card__poster-wrap {
  position: relative;
  aspect-ratio: 5 / 7;
  background: var(--placeholder-gradient);
  overflow: hidden;
}

.media-card__poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.media-card:hover .media-card__poster {
  transform: scale(1.04);
}

.media-card__top-overlay {
  position: absolute;
  top: 0.55rem;
  left: 0.55rem;
  right: 0.55rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.4rem;
  pointer-events: none;
}

.media-card__bottom-overlay {
  position: absolute;
  bottom: 0.55rem;
  left: 0.55rem;
  pointer-events: none;
}

.media-card__rank {
  padding: 0.2rem 0.55rem;
  border-radius: var(--radius-full);
  background: var(--primary-color);
  color: var(--text-on-brand);
  font-size: 0.78rem;
  font-weight: 800;
  box-shadow: var(--shadow-sm);
}

.media-card__type {
  padding: 0.2rem 0.55rem;
  border-radius: var(--radius-full);
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  box-shadow: var(--shadow-sm);
}

.media-card__type--anime {
  background: var(--anime-badge);
  color: var(--text-on-brand);
}

.media-card__type--manga {
  background: var(--manga-badge);
  color: #ffffff;
}

.media-card__body {
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  flex: 1;
}

.media-card__title {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--text-highlight);
  line-height: 1.32;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.64em;
}

.media-card__meta {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.media-card__status-row {
  display: flex;
  align-items: center;
}

.media-card__genres {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: auto;
  padding-top: 0.35rem;
}

.media-card__genre {
  padding: 0.15rem 0.45rem;
  border-radius: var(--radius-sm);
  background: var(--bg-strip);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-size: 0.72rem;
  font-weight: 500;
}
</style>
