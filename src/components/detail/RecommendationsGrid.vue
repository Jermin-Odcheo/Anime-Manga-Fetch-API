<script setup>
import { RouterLink } from 'vue-router';
import { ThumbsUp } from '@lucide/vue';

const props = defineProps({
  recommendations: { type: Array, required: true },
  mediaType: { type: String, required: true },
});

function targetRoute(malId) {
  return {
    name: props.mediaType === 'manga' ? 'manga-detail' : 'anime-detail',
    params: { id: malId },
  };
}
</script>

<template>
  <section v-if="recommendations.length" class="detail-section">
    <div class="section-header">
      <div>
        <h2 class="section-title">Recommended {{ mediaType === 'manga' ? 'Manga' : 'Anime' }}</h2>
        <p class="section-subtitle">Titles frequently recommended by fans of this entry</p>
      </div>
    </div>

    <div class="recs-strip">
      <RouterLink
        v-for="rec in recommendations.slice(0, 12)"
        :key="rec.malId"
        :to="targetRoute(rec.malId)"
        class="rec-card"
      >
        <div class="rec-card__poster-wrap">
          <img :src="rec.image" :alt="rec.title" class="rec-card__poster" loading="lazy" />
          <span class="rec-card__votes">
            <ThumbsUp :size="11" aria-hidden="true" />
            {{ rec.votes }}
          </span>
        </div>
        <h3 class="rec-card__title">{{ rec.title }}</h3>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.recs-strip {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0.95rem;
}

.rec-card {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  background: var(--surface-raised);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  overflow: hidden;
  padding-bottom: 0.6rem;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.rec-card:hover {
  transform: translateY(-3px);
  border-color: var(--primary-color);
}

.rec-card__poster-wrap {
  position: relative;
  aspect-ratio: 5 / 7;
  background: var(--placeholder-gradient);
}

.rec-card__poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.rec-card__votes {
  position: absolute;
  bottom: 0.4rem;
  left: 0.4rem;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.16rem 0.45rem;
  border-radius: var(--radius-full);
  background: rgba(24, 25, 28, 0.88);
  color: var(--primary-color);
  font-size: 0.72rem;
  font-weight: 700;
}

.rec-card__title {
  padding: 0 0.6rem;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-highlight);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
